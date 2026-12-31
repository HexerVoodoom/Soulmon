package com.soulmon.wallpaper

import android.app.KeyguardManager
import android.app.WallpaperManager
import android.content.Context
import android.content.SharedPreferences
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.provider.Settings
import android.service.wallpaper.WallpaperService
import android.util.Log
import android.view.MotionEvent
import android.view.SurfaceHolder
import com.soulmon.R
import com.soulmon.wallpaper.WallpaperReactions.Kind
import com.soulmon.wallpaper.WallpaperReactions.Reaction
import com.soulmon.widget.WidgetEventQueue
import com.soulmon.widget.WidgetRenderer
import com.soulmon.widget.WidgetVpet
import com.soulmon.widget.WidgetVpet.FoodTier
import java.util.Calendar
import java.util.concurrent.Executors
import kotlin.math.abs

/**
 * O papel de parede vivo: o cenário e o Soulmon do jogador atrás dos ícones.
 * Só desenha com a tela visível, com poucos quadros por segundo; em economia de bateria fica parado num quadro.
 * Sem rede e sem trabalho em segundo plano: os dados são os que o app já deixou para os widgets.
 */
class SoulmonWallpaperService : WallpaperService() {
    override fun onCreateEngine(): Engine = SoulmonEngine()

    inner class SoulmonEngine : Engine(), SharedPreferences.OnSharedPreferenceChangeListener {
        private val app = applicationContext
        private val main = Handler(Looper.getMainLooper())
        private val loader = Executors.newSingleThreadExecutor()
        private val art = WallpaperArt(app)
        private val store = WallpaperStore(app)
        private val painter = WallpaperPainter(app)
        private val widget = app.getSharedPreferences(WidgetRenderer.PREFS_NAME, Context.MODE_PRIVATE)
        private val checks = app.getSharedPreferences(WidgetEventQueue.Store.PREFS_NAME, Context.MODE_PRIVATE)
        private val power = app.getSystemService(PowerManager::class.java)

        private var shown = false
        private var loadedKey = ""
        private var failed = false
        private var pet: Bitmap? = null
        private var fx: Map<String, Bitmap?> = emptyMap()
        private var hungryIcon: Bitmap? = null
        private var starvingIcon: Bitmap? = null

        private var foes: Map<String, Bitmap?> = emptyMap()
        private var map: Bitmap? = null
        private var spots: List<WallpaperHome.Spot> = emptyList()
        /** O achado que ele está segurando: id e arte. */
        private var find: Pair<String, Bitmap?>? = null

        private var reaction: Reaction? = null
        private var line: String? = null
        private var lastCheerAt = 0L
        private var marksUntil = 0L
        /** As marcas aparecem na altura do toque: se ali estava vazio, é a linha com menos ícones. */
        private var markY = 0f
        private var held = false
        /** O mapa que aparece depois do carinho; tocar nele manda explorar. */
        private var mapUntil = 0L
        private var mapX = 0f
        /** Fala durante a viagem, quando ele não interrompe o que está fazendo. */
        private var tripLine: String? = null
        private var tripLineAt = 0L

        private val frame = Runnable { tick() }
        private val open = Runnable { openApp() }

        override fun onCreate(holder: SurfaceHolder) {
            super.onCreate(holder)
            for (p in listOf(widget, checks, store.prefs)) p.registerOnSharedPreferenceChangeListener(this)
            setTouchEventsEnabled(!isPreview)
        }

        override fun onDestroy() {
            for (p in listOf(widget, checks, store.prefs)) p.unregisterOnSharedPreferenceChangeListener(this)
            shown = false
            main.removeCallbacks(frame)
            main.removeCallbacks(open)
            loader.shutdownNow()
            super.onDestroy()
        }

        override fun onSurfaceChanged(holder: SurfaceHolder, format: Int, width: Int, height: Int) {
            super.onSurfaceChanged(holder, format, width, height)
            painter.resize(width, height, store.ground)
            wake()
        }

        override fun onSurfaceRedrawNeeded(holder: SurfaceHolder) {
            painter.redrawAll()
            wake()
        }

        override fun onSurfaceDestroyed(holder: SurfaceHolder) {
            shown = false
            main.removeCallbacks(frame)
            super.onSurfaceDestroyed(holder)
        }

        override fun onVisibilityChanged(visible: Boolean) {
            shown = visible
            if (visible) return wake()
            main.removeCallbacks(frame)
            release()
            if (failed) loadedKey = ""
        }

        override fun onSharedPreferenceChanged(p: SharedPreferences?, key: String?) {
            if (shown) wake()
        }

        /** O launcher só manda este comando quando o toque cai num espaço vazio. */
        override fun onCommand(action: String?, x: Int, y: Int, z: Int, extras: Bundle?, resultRequested: Boolean): Bundle? {
            if (action == WallpaperManager.COMMAND_TAP && shown && !isPreview && !isStill()) tapped(x.toFloat(), y.toFloat())
            return null
        }

        override fun onTouchEvent(e: MotionEvent) {
            if (clock() >= marksUntil && !held) return
            val lifting = e.actionMasked != MotionEvent.ACTION_DOWN && e.actionMasked != MotionEvent.ACTION_POINTER_DOWN && e.actionMasked != MotionEvent.ACTION_MOVE
            val n = if (lifting) 0 else e.pointerCount
            val on = WallpaperReactions.holdsBothMarks(FloatArray(n) { e.getX(it) }, FloatArray(n) { e.getY(it) }, painter.w, painter.h, markY)
            if (on == held) return
            if (!on) return release()
            held = true
            main.postDelayed(open, WallpaperReactions.MARK_HOLD_MS)
            wake()
        }

        private fun release() {
            held = false
            main.removeCallbacks(open)
        }

        private fun openApp() {
            release()
            if (app.getSystemService(KeyguardManager::class.java).isKeyguardLocked) return
            app.packageManager.getLaunchIntentForPackage(app.packageName)?.let(::startActivity)
        }

        private fun wake() {
            main.removeCallbacks(frame)
            if (shown) main.post(frame)
        }

        private fun isStill() = power.isPowerSaveMode ||
            Settings.Global.getFloat(app.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f) == 0f

        private fun hourOf(now: Long) = Calendar.getInstance().apply { timeInMillis = now }.get(Calendar.HOUR_OF_DAY)

        private fun instant(key: String) = if (widget.contains(key)) widget.getLong(key, 0L) else null

        private fun food(now: Long) = WidgetVpet.foodTier(now, instant("hungry_at"), instant("starving_at"))

        /** À noite, ou quando a pessoa o pôs para dormir no app. */
        private fun isAsleep(now: Long) = widget.getBoolean("pet_sleeping", false) || WallpaperScene.isSleeping(hourOf(now))

        private fun idle(now: Long, asleep: Boolean) = if (asleep) WallpaperHome.sleeping(now, spots) else WallpaperHome.idle(now, spots)

        private fun poseAt(now: Long, asleep: Boolean): WallpaperScene.Pose {
            val base: (Long) -> WallpaperScene.Pose = { idle(it, asleep) }
            reaction?.let { r -> WallpaperReactions.pose(r, now, base)?.let { return it } }
            reaction = null
            line = null
            return base(now)
        }

        private fun react(kind: Kind, now: Long, to: Float? = null, say: String? = null) {
            val from = poseAt(now, isAsleep(now)).x
            reaction = Reaction(kind, now, from, to ?: from)
            line = say
            wake()
        }

        private fun tapped(x: Float, y: Float) {
            if (pet == null) return
            val now = clock()
            marksUntil = now + WallpaperReactions.MARK_SHOW_MS
            markY = y.coerceIn(painter.h * 0.12f, painter.h * 0.9f)
            val asleep = isAsleep(now)
            val trip = store.trip
            if (trip != null) return sayOnTrip(now, getString(R.string.wallpaper_trip_back_in, Expedition.durationText(Expedition.remainingMs(trip, now))))
            if (now < mapUntil && abs(x - mapX) < painter.size * 0.35f && abs(y - mapY()) < painter.size * 0.35f) {
                mapUntil = 0
                reaction = null
                store.sendOut(now)
                return
            }
            val petX = poseAt(now, asleep).x
            val near = abs(x - petX * painter.w) < painter.size * 0.6f &&
                y in painter.floorY - painter.size * 1.6f..painter.floorY + painter.size * 0.2f
            when {
                near && (!asleep || store.newFind != null) -> {
                    mapUntil = now + MAP_SHOW_MS
                    mapX = (petX + (if (petX > 0.5f) -0.3f else 0.3f)) * painter.w
                    react(Kind.PET, now, say = art.finds.firstOrNull { it.id == store.newFind }?.let { getString(R.string.wallpaper_found, it.title) }
                        ?: WidgetRenderer.say(app, if (food(now) == FoodTier.FED) R.array.widget_say_fine else R.array.widget_say_hungry))
                    store.newFind = null
                }
                near -> react(Kind.PET, now)
                asleep -> wake()
                else -> react(Kind.VISIT, now, to = (x / painter.w).coerceIn(0.15f, 0.85f))
            }
        }

        private fun mapY() = painter.floorY - painter.size * 0.75f

        private fun sayOnTrip(now: Long, say: String) {
            tripLine = say
            tripLineAt = now
            wake()
        }

        /** Comemora o que apareceu concluído desde a última olhada, no app ou no widget. */
        private fun cheerIfNew(now: Long) {
            if (isPreview) return
            val counted = widget.getInt("completed_tasks", 0)
            val done = counted + WidgetEventQueue.pendingDoneKeys(WidgetEventQueue.Store.read(app)).size
            val seen = store.seenDone
            if (done == seen) return
            store.seenDone = done
            if (!WallpaperReactions.shouldCheer(seen, done, lastCheerAt, now)) return
            lastCheerAt = now
            // Com check do widget ainda na fila, a contagem pode ser de ontem: só o app sabe que o dia fechou.
            val all = done == counted && done >= widget.getInt("total_tasks", 0)
            val say = WidgetRenderer.say(app, if (all) R.array.widget_say_task else R.array.wallpaper_say_cheer)
            if (store.trip == null) react(Kind.CHEER, now, say = say) else sayOnTrip(now, say)
        }

        private fun tick() {
            main.removeCallbacks(frame)
            if (!shown || painter.w == 0) return
            val still = isStill()
            // Parado, o quadro é sempre o mesmo: um instante fixo, para ele não mudar de lugar a cada conferência.
            val now = clock()
            val asleep = isAsleep(now)
            val trip = tripNow(now)
            loadIfNeeded(WallpaperScene.isDay(hourOf(now)), trip?.let { Expedition.scene(it, now) })
            // Relógio atrasado pela pessoa não pode deixar marcas e mapa na tela por horas.
            if (marksUntil - now > WallpaperReactions.MARK_SHOW_MS) marksUntil = 0
            if (mapUntil - now > MAP_SHOW_MS) mapUntil = 0
            if (!still) cheerIfNew(now)
            val moving = when {
                still -> composeStill(asleep)
                trip != null -> composeTrip(trip, now, asleep)
                else -> compose(now, asleep)
            }
            painter.flush(surfaceHolder)
            main.postDelayed(frame, WallpaperScene.frameDelayMs(asleep && !moving, moving, still) ?: STILL_RECHECK_MS)
        }

        private fun tripNow(now: Long) = if (isPreview) store.trip?.takeUnless { Expedition.isBack(it, now) } else store.settle(now, art.finds)

        /** Troca de cenário, turno, altura ou sprite: prepara os bitmaps fora do desenho e redesenha quando ficam prontos. */
        private fun loadIfNeeded(day: Boolean, away: String?) {
            val scene = away ?: widget.getString("vpet_bg", null)
            val decor = if (away == null) widget.getString("decor", null) else null
            val carried = if (away == null) store.newFind else null
            val ground = store.ground
            val (w, h) = painter.w to painter.h
            val key = listOf(w, h, scene, day, ground, decor, carried, away != null, widget.getString("own_sprite_key", null), widget.getString("pet_line", null),
                widget.getString("current_stage", null)).joinToString("|")
            if (key == loadedKey) return
            loadedKey = key
            loader.execute {
                try {
                    val pieces = WallpaperHome.equipped(decor).mapNotNull { (slot, id) -> art.bitmap("decor/${art.artId(id)}")?.let { Triple(slot, id, it) } }
                    val placed = WallpaperHome.place(pieces.associate { it.first to it.second }, w, h, ground) { id -> pieces.first { it.second == id }.third.let { it.width to it.height } }
                    val bg = art.background(art.scene(scene, day), w, h, ground, placed.map { p -> pieces.first { it.second == p.id }.third to p.box })
                    val rivals = if (away == null) emptyMap() else foes.ifEmpty { Expedition.FOES.associateWith { id -> art.bitmap("foe/$id")?.let(art::trimmed) } }
                    val brought = carried?.let { it to art.bitmap("find/$it") }
                    // Sem jogo começado não há Soulmon da pessoa: só o cenário.
                    val sprite = if (widget.contains("current_stage")) WidgetRenderer.petBitmap(app, SPRITE_PX)?.let(art::trimmed) else null
                    val sheets = fx.ifEmpty { FX.associateWith { art.bitmap("fx/$it") } }
                    val mapArt = map ?: art.bitmap("find/adv-mapa-rasgado")
                    val icons = listOf(R.drawable.vpet_fome_medio, R.drawable.vpet_fome_faminto).map { BitmapFactory.decodeResource(app.resources, it) }
                    main.post {
                        if (key != loadedKey) return@post
                        // Girou ou dobrou enquanto carregava: esta carga já nasceu velha.
                        if (w != painter.w || h != painter.h) {
                            loadedKey = ""
                            return@post wake()
                        }
                        failed = false
                        painter.resize(w, h, ground)
                        painter.background(bg)
                        pet = sprite
                        fx = sheets
                        map = mapArt
                        foes = rivals
                        find = brought
                        spots = WallpaperHome.spots(placed, w, h)
                        hungryIcon = icons[0]
                        starvingIcon = icons[1]
                        wake()
                    }
                } catch (e: Throwable) {
                    // Arte ilegível ou falta de memória (`OutOfMemoryError` não é `Exception`) não pode derrubar o processo do app: fica o fundo anterior e tenta de novo na próxima vez que aparecer.
                    Log.w("SoulmonWallpaper", "arte", e)
                    main.post { failed = true }
                }
            }
        }

        /** Economia de bateria: um quadro só, sem nada que dependa da hora. */
        private fun composeStill(asleep: Boolean): Boolean {
            reaction = null
            marksUntil = 0
            mapUntil = 0
            pet?.let { painter.pet(it, if (asleep) WallpaperHome.sleeping(0, spots) else WallpaperScene.resting(0, 0.5f, false)) }
            return false
        }

        private fun composeTrip(trip: Expedition.Trip, now: Long, asleep: Boolean): Boolean {
            reaction = null
            val p = painter
            val s = p.size
            if (now < marksUntil) p.marks(markY, held)
            val shot = Expedition.shot(trip, now)
            val pose = if (asleep) WallpaperScene.sleeping(now) else shot.pet
            val head = p.floorY - s * (1.05f + pose.lift)
            if (!asleep) shot.foe?.let { f -> foes[Expedition.foeAt(trip, now)]?.let { p.pet(it, f, shot.foeAlpha, 0.85f) } }
            pet?.let { p.pet(it, pose) }
            if (asleep) sleepZ(now, pose)
            else shot.hit?.let { t -> fx["anim-sparkle-pop"]?.let { p.cell(it, t, (if (shot.hitFoe) shot.foe!!.x - 0.06f else pose.x + 0.06f) * p.w, p.floorY - s * 0.5f, s * 0.6f, lit = true) } }
            if (shot.won && !asleep) fx["anim-sparkle-pop"]?.let { p.cell(it, now % 700 / 700f, pose.x * p.w + s * 0.5f, head, s * 0.45f, lit = true) }
            tripLine?.takeIf { now - tripLineAt in 0..TRIP_LINE_MS }?.let { p.say(it, pose.x.coerceIn(0.2f, 0.8f), p.floorY - s * 1.5f) }
            return !asleep && (pose.moving || shot.foe != null)
        }

        private fun sleepZ(now: Long, pose: WallpaperScene.Pose) = fx["anim-sleep-z"]?.let { sheet ->
            val s = painter.size
            val t = (now % 3600) / 3600f
            painter.cell(sheet, t, pose.x * painter.w + s * (0.33f + 0.12f * t), painter.floorY - s * (0.8f + pose.lift + 0.25f * t), s * 0.3f, lit = true)
        }

        /** Em casa. `true` = algo se mexe e pede mais quadros. */
        private fun compose(now: Long, asleep: Boolean): Boolean {
            val tier = food(now)
            val reacting = poseAt(now, asleep)
            val pose = if (tier == FoodTier.STARVING && reaction == null && !asleep) WallpaperScene.droopy(reacting) else reacting
            val p = painter
            val s = p.size
            val x = pose.x * p.w
            val head = p.floorY - s * (1.05f + (if (reaction == null) pose.lift else 0f))
            if (now < marksUntil) p.marks(markY, held)
            if (now < mapUntil) map?.let { p.badge(it, mapX, mapY(), s * 0.45f) }
            pet?.let { p.pet(it, pose) }
            val r = reaction
            when {
                r != null -> {
                    val t = (now - r.at - r.goMs) / 1000f
                    if (r.kind == Kind.PET && t in 0f..1.2f) fx["anim-heart-burst"]?.let { p.cell(it, t / 1.2f, x + s * 0.45f, head, s * 0.5f) }
                    if (r.kind == Kind.CHEER && t in 0f..2.6f) fx["anim-sparkle-pop"]?.let { sheet ->
                        for (i in 0..2) p.cell(sheet, (t * 1.5f + i * 0.33f) % 1f, x + s * (i - 1) * 0.6f, head + s * (if (i == 1) -0.25f else 0.2f), s * 0.42f, lit = true)
                    }
                    line?.let { if (now >= r.at + r.goMs && now < r.holdUntil) p.say(it, pose.x, head - s * 0.32f) }
                }
                find != null -> find?.second?.let { p.badge(it, x, head - s * 0.3f, s * 0.42f) }
                asleep -> sleepZ(now, pose)
                // Um lembrete de tempos em tempos, nunca o tempo todo.
                tier != FoodTier.FED && now % 20_000 < 7_000 -> (if (tier == FoodTier.STARVING) starvingIcon else hungryIcon)
                    ?.let { p.cell(it, 0f, x + s * 0.4f, head - s * 0.02f, s * 0.36f) }
                else -> WallpaperHome.admiring(now, spots)?.let { (box, since) ->
                    fx["anim-sparkle-pop"]?.let { p.cell(it, since % 800 / 800f, (box.l + box.r) / 2, box.t + box.h * 0.3f, s * 0.4f, lit = true) }
                }
            }
            return pose.moving || reaction != null
        }
    }

    companion object {
        /** O relógio do papel de parede. Só o app de teste (`src/papel`) o adianta, para mostrar a noite sem esperar. */
        var clock: () -> Long = System::currentTimeMillis
        private const val SPRITE_PX = 512
        private const val MAP_SHOW_MS = 7_000L
        private const val TRIP_LINE_MS = 4_000L
        private const val STILL_RECHECK_MS = 60_000L
        private val FX = listOf("anim-sleep-z", "anim-heart-burst", "anim-sparkle-pop")
    }
}
