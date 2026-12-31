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
        private var pet: Bitmap? = null
        private var fx: Map<String, Bitmap?> = emptyMap()
        private var hungryIcon: Bitmap? = null
        private var starvingIcon: Bitmap? = null

        private var reaction: Reaction? = null
        private var line: String? = null
        private var lastCheerAt = 0L
        private var marksUntil = 0L
        /** As marcas aparecem na altura do toque: se ali estava vazio, é a linha com menos ícones. */
        private var markY = 0f
        private var held = false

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

        private fun idle(now: Long, asleep: Boolean) = if (asleep) WallpaperScene.sleeping(now) else WallpaperScene.wandering(now)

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
            val now = clock()
            marksUntil = now + WallpaperReactions.MARK_SHOW_MS
            markY = y.coerceIn(painter.h * 0.12f, painter.h * 0.9f)
            val asleep = isAsleep(now)
            val near = abs(x - poseAt(now, asleep).x * painter.w) < painter.size * 0.6f &&
                y in painter.floorY - painter.size * 1.2f..painter.floorY + painter.size * 0.2f
            when {
                near -> react(Kind.PET, now, say = if (asleep) null else WidgetRenderer.say(app, if (food(now) == FoodTier.FED) R.array.widget_say_fine else R.array.widget_say_hungry))
                asleep -> wake()
                else -> react(Kind.VISIT, now, to = (x / painter.w).coerceIn(0.15f, 0.85f))
            }
        }

        /** Comemora o que apareceu concluído desde a última olhada, no app ou no widget. */
        private fun cheerIfNew(now: Long) {
            if (isPreview) return
            val done = widget.getInt("completed_tasks", 0) + WidgetEventQueue.pendingDoneKeys(WidgetEventQueue.Store.read(app)).size
            val seen = store.seenDone
            if (done == seen) return
            store.seenDone = done
            if (!WallpaperReactions.shouldCheer(seen, done, lastCheerAt, now)) return
            lastCheerAt = now
            val all = done >= widget.getInt("total_tasks", 0)
            react(Kind.CHEER, now, say = WidgetRenderer.say(app, if (all) R.array.widget_say_task else R.array.wallpaper_say_cheer))
        }

        private fun tick() {
            main.removeCallbacks(frame)
            if (!shown || painter.w == 0) return
            val still = isStill()
            // Parado, o quadro é sempre o mesmo: um instante fixo, para ele não mudar de lugar a cada conferência.
            val now = clock()
            val asleep = isAsleep(now)
            loadIfNeeded(WallpaperScene.isDay(hourOf(now)))
            if (still) reaction = null else cheerIfNew(now)
            val pose = compose(if (still) STILL_AT else now, asleep, if (still) FoodTier.FED else food(now))
            painter.flush(surfaceHolder)
            val moving = pose.moving || reaction != null
            main.postDelayed(frame, WallpaperScene.frameDelayMs(asleep && !moving, moving, still) ?: STILL_RECHECK_MS)
        }

        /** Troca de cenário, turno, altura ou sprite: prepara os bitmaps fora do desenho e redesenha quando ficam prontos. */
        private fun loadIfNeeded(day: Boolean) {
            val scene = widget.getString("vpet_bg", null)
            val ground = store.ground
            val (w, h) = painter.w to painter.h
            val key = listOf(w, h, scene, day, ground, widget.getString("own_sprite_key", null), widget.getString("pet_line", null),
                widget.getString("current_stage", null)).joinToString("|")
            if (key == loadedKey) return
            loadedKey = key
            loader.execute {
                try {
                    val bg = art.background(art.scene(scene, day), w, h, ground)
                    val sprite = WidgetRenderer.petBitmap(app, SPRITE_PX)?.let(art::trimmed)
                    val sheets = fx.ifEmpty { FX.associateWith { art.bitmap("fx/$it") } }
                    val icons = listOf(R.drawable.vpet_fome_medio, R.drawable.vpet_fome_faminto).map { BitmapFactory.decodeResource(app.resources, it) }
                    main.post {
                        if (key != loadedKey) return@post
                        painter.resize(w, h, ground)
                        painter.background(bg)
                        pet = sprite
                        fx = sheets
                        hungryIcon = icons[0]
                        starvingIcon = icons[1]
                        wake()
                    }
                } catch (e: Exception) {
                    // Arte ilegível não pode derrubar o processo do app: fica o fundo anterior e tenta de novo na próxima vez que aparecer.
                    Log.w("SoulmonWallpaper", "arte", e)
                    main.post { loadedKey = "" }
                }
            }
        }

        private fun compose(now: Long, asleep: Boolean, tier: FoodTier): WallpaperScene.Pose {
            val reacting = poseAt(now, asleep)
            val pose = if (tier == FoodTier.STARVING && reaction == null && !asleep) WallpaperScene.droopy(reacting) else reacting
            val p = painter
            val s = p.size
            val x = pose.x * p.w
            val head = p.floorY - s * 1.05f
            if (now < marksUntil) p.marks(markY, held)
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
                asleep -> fx["anim-sleep-z"]?.let { sheet ->
                    val t = (now % 3600) / 3600f
                    p.cell(sheet, t, x + s * (0.33f + 0.12f * t), head + s * (0.25f - 0.25f * t), s * 0.3f, lit = true)
                }
                // Um lembrete de tempos em tempos, nunca o tempo todo.
                tier != FoodTier.FED && now % 20_000 < 7_000 -> (if (tier == FoodTier.STARVING) starvingIcon else hungryIcon)
                    ?.let { p.cell(it, 0f, x + s * 0.4f, head - s * 0.02f, s * 0.36f) }
            }
            return pose
        }
    }

    companion object {
        /** O relógio do papel de parede. Só o app de teste (`src/papel`) o adianta, para mostrar a noite sem esperar. */
        var clock: () -> Long = System::currentTimeMillis
        private const val SPRITE_PX = 512
        private const val STILL_AT = 13_000L
        private const val STILL_RECHECK_MS = 60_000L
        private val FX = listOf("anim-sleep-z", "anim-heart-burst", "anim-sparkle-pop")
    }
}
