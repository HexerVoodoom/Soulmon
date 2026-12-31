package com.soulmon.wallpaper

import android.content.Context
import android.content.SharedPreferences
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.LightingColorFilter
import android.graphics.Paint
import android.graphics.Rect
import android.graphics.RectF
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.provider.Settings
import android.service.wallpaper.WallpaperService
import android.view.SurfaceHolder
import com.soulmon.widget.WidgetRenderer
import java.util.Calendar
import java.util.concurrent.Executors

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
        private val widget = app.getSharedPreferences(WidgetRenderer.PREFS_NAME, Context.MODE_PRIVATE)
        private val power = app.getSystemService(PowerManager::class.java)

        private val paint = Paint(Paint.FILTER_BITMAP_FLAG)
        private val shadow = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = 0x55000000 }
        /** O "Z" da arte é escuro: clareado para aparecer na noite. */
        private val bright = Paint(Paint.FILTER_BITMAP_FLAG).apply { colorFilter = LightingColorFilter(0xFFFFFF, 0x9FB8B4) }
        private val dst = RectF()

        private var w = 0
        private var h = 0
        private var shown = false
        /** O que o último quadro desenhou por cima do fundo; o próximo só mexe nisso e no que for novo. */
        private val last = Rect()
        private val dirty = Rect()
        private var full = true
        private var loadedKey = ""
        private var background: Bitmap? = null
        private var pet: Bitmap? = null
        private var sleepZ: Bitmap? = null

        private val frame = Runnable { tick() }

        override fun onCreate(holder: SurfaceHolder) {
            super.onCreate(holder)
            widget.registerOnSharedPreferenceChangeListener(this)
            store.prefs.registerOnSharedPreferenceChangeListener(this)
        }

        override fun onDestroy() {
            widget.unregisterOnSharedPreferenceChangeListener(this)
            store.prefs.unregisterOnSharedPreferenceChangeListener(this)
            main.removeCallbacks(frame)
            loader.shutdownNow()
            super.onDestroy()
        }

        override fun onSurfaceChanged(holder: SurfaceHolder, format: Int, width: Int, height: Int) {
            super.onSurfaceChanged(holder, format, width, height)
            w = width
            h = height
            full = true
            wake()
        }

        override fun onSurfaceDestroyed(holder: SurfaceHolder) {
            shown = false
            main.removeCallbacks(frame)
            super.onSurfaceDestroyed(holder)
        }

        override fun onSurfaceRedrawNeeded(holder: SurfaceHolder) {
            full = true
            wake()
        }

        override fun onVisibilityChanged(visible: Boolean) {
            shown = visible
            if (visible) wake() else main.removeCallbacks(frame)
        }

        override fun onSharedPreferenceChanged(p: SharedPreferences?, key: String?) {
            if (shown) wake()
        }

        private fun wake() {
            main.removeCallbacks(frame)
            main.post(frame)
        }

        private fun tick() {
            main.removeCallbacks(frame)
            if (!shown || w == 0) return
            val now = clock()
            val hour = Calendar.getInstance().apply { timeInMillis = now }.get(Calendar.HOUR_OF_DAY)
            val asleep = WallpaperScene.isSleeping(hour)
            loadIfNeeded(WallpaperScene.isDay(hour))
            val pose = if (asleep) WallpaperScene.sleeping(now) else WallpaperScene.wandering(now)
            draw(pose, asleep, now)
            main.postDelayed(frame, WallpaperScene.frameDelayMs(asleep, pose.walking, isStill()) ?: STILL_RECHECK_MS)
        }

        private fun isStill() = power.isPowerSaveMode ||
            Settings.Global.getFloat(app.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f) == 0f

        /** Troca de cenário, turno, altura ou sprite: prepara os bitmaps fora do desenho e redesenha quando ficam prontos. */
        private fun loadIfNeeded(day: Boolean) {
            val scene = widget.getString("vpet_bg", null)
            val ground = store.ground
            val key = listOf(w, h, scene, day, ground, widget.getString("own_sprite_key", null), widget.getString("pet_line", null),
                widget.getString("current_stage", null)).joinToString("|")
            if (key == loadedKey) return
            loadedKey = key
            val (width, height) = w to h
            loader.execute {
                val bg = art.background(art.scene(scene, day), width, height, ground)
                val sprite = WidgetRenderer.petBitmap(app, SPRITE_PX)?.let(art::trimmed)
                val z = art.bitmap("fx/anim-sleep-z")
                main.post {
                    if (key != loadedKey) return@post
                    background = bg
                    full = true
                    pet = sprite
                    sleepZ = z
                    wake()
                }
            }
        }

        private fun draw(pose: WallpaperScene.Pose, asleep: Boolean, now: Long) {
            val bg = background ?: return
            val holder = surfaceHolder
            // Só o retângulo em volta da criatura é redesenhado: a tela inteira, 15 vezes por segundo, gastaria bateria à toa.
            val box = petBox(pose)
            if (full) dirty.set(0, 0, w, h) else { dirty.set(box); dirty.union(last) }
            val c = try { holder.lockCanvas(dirty) } catch (e: IllegalStateException) { null } ?: return
            try {
                c.drawBitmap(bg, 0f, 0f, null)
                pet?.let { drawPet(c, it, pose) }
                if (asleep) drawSleep(c, pose, now)
            } finally {
                holder.unlockCanvasAndPost(c)
            }
            last.set(box)
            full = false
        }

        /** Tudo que se mexe com a criatura (pulo, "Z", sombra) cabe aqui. */
        private fun petBox(pose: WallpaperScene.Pose): Rect {
            val size = WallpaperScene.petSize(w, h)
            val cx = pose.x * w
            val floor = store.ground * h
            return Rect((cx - size * 0.8f).toInt(), (floor - size * 1.6f).toInt(), (cx + size * 0.8f).toInt(), (floor + size * 0.1f).toInt())
        }

        private fun drawPet(c: Canvas, sprite: Bitmap, pose: WallpaperScene.Pose) {
            val size = WallpaperScene.petSize(w, h)
            val cx = pose.x * w
            val floor = store.ground * h
            val sw = size * 0.32f * (1 - pose.lift)
            c.drawOval(cx - sw, floor - size * 0.035f, cx + sw, floor + size * 0.035f, shadow)
            c.save()
            c.translate(cx, floor - pose.lift * size)
            c.rotate(pose.tilt)
            c.scale(if (pose.facingLeft) -pose.scaleX else pose.scaleX, pose.scaleY)
            val k = size / maxOf(sprite.width, sprite.height)
            dst.set(-sprite.width * k / 2, -sprite.height * k, sprite.width * k / 2, 0f)
            c.drawBitmap(sprite, null, dst, paint)
            c.restore()
        }

        private fun drawSleep(c: Canvas, pose: WallpaperScene.Pose, now: Long) {
            val sheet = sleepZ ?: return
            val size = WallpaperScene.petSize(w, h)
            val cell = sheet.height
            val t = (now % 3600) / 3600f
            val i = (t * (sheet.width / cell)).toInt()
            val z = size * 0.3f
            val x = pose.x * w + size * (0.18f + 0.12f * t)
            val y = store.ground * h - size * (0.95f + 0.25f * t)
            dst.set(x, y, x + z, y + z)
            c.drawBitmap(sheet, Rect(i * cell, 0, (i + 1) * cell, cell), dst, bright)
        }
    }

    companion object {
        /** O relógio do papel de parede. Só o app de teste (`src/papel`) o adianta, para mostrar a noite sem esperar. */
        var clock: () -> Long = System::currentTimeMillis
        private const val SPRITE_PX = 512
        private const val STILL_RECHECK_MS = 60_000L
    }
}
