package com.soulmon.wallpaper

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.LightingColorFilter
import android.graphics.Paint
import android.graphics.Rect
import android.graphics.RectF
import android.graphics.Typeface
import android.text.Layout
import android.text.StaticLayout
import android.text.TextPaint
import android.view.SurfaceHolder
import com.soulmon.R
import kotlin.math.ceil
import kotlin.math.floor

/**
 * Desenha um quadro. Cada peça entra em [ops] com o retângulo dela; só a união do quadro anterior com o atual é
 * redesenhada, porque a tela inteira 15 vezes por segundo gastaria bateria à toa.
 */
class WallpaperPainter(context: Context) {
    var w = 0
        private set
    var h = 0
        private set
    var floorY = 0f
        private set
    val size get() = WallpaperScene.petSize(w, h)

    private var background: Bitmap? = null
    private var full = true
    private val last = Rect()
    private val dirty = Rect()
    private val ops = ArrayList<Pair<RectF, (Canvas) -> Unit>>()

    private val sprite = Paint(Paint.FILTER_BITMAP_FLAG)
    /** O "Z" e as centelhas da arte são escuros: clareados para aparecer na noite. */
    private val bright = Paint(Paint.FILTER_BITMAP_FLAG).apply { colorFilter = LightingColorFilter(0xFFFFFF, 0x9FB8B4) }
    private val shadow = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = 0x55000000 }
    private val bubble = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = context.getColor(R.color.wallpaper_bubble) }
    private val ring = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = context.getColor(R.color.wallpaper_accent); style = Paint.Style.STROKE }
    private val ringFill = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = 0x55000000 }
    private val text = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
        color = context.getColor(R.color.wallpaper_text)
        typeface = Typeface.DEFAULT_BOLD
    }
    private var line: String? = null
    private var lineLayout: StaticLayout? = null

    fun resize(width: Int, height: Int, ground: Float) {
        w = width
        h = height
        floorY = ground * height
        full = true
        line = null
    }

    fun redrawAll() { full = true }

    fun background(b: Bitmap) {
        background = b
        full = true
    }

    fun add(bounds: RectF, draw: (Canvas) -> Unit) { ops.add(bounds to draw) }

    fun pet(b: Bitmap, pose: WallpaperScene.Pose, alpha: Float = 1f, scale: Float = 1f) {
        val cx = pose.x * w
        val s = size * scale
        val k = s / maxOf(b.width, b.height)
        add(RectF(cx - s * 0.7f, floorY - s * (1.15f + pose.lift), cx + s * 0.7f, floorY + s * 0.08f)) { c ->
            val sw = s * 0.32f * (1 - pose.lift)
            if (alpha == 1f) c.drawOval(cx - sw, floorY - s * 0.035f, cx + sw, floorY + s * 0.035f, shadow)
            c.save()
            c.translate(cx, floorY - pose.lift * s)
            c.rotate(pose.tilt)
            c.scale(if (pose.facingLeft) -pose.scaleX else pose.scaleX, pose.scaleY)
            sprite.alpha = (alpha * 255).toInt()
            c.drawBitmap(b, null, RectF(-b.width * k / 2, -b.height * k, b.width * k / 2, 0f), sprite)
            sprite.alpha = 255
            c.restore()
        }
    }

    /** Uma célula quadrada da tira [sheet], centrada em ([cx], [cy]). */
    fun cell(sheet: Bitmap, t: Float, cx: Float, cy: Float, side: Float, lit: Boolean = false) {
        val n = sheet.width / sheet.height
        val i = (t * n).toInt().coerceIn(0, n - 1)
        val r = RectF(cx - side / 2, cy - side / 2, cx + side / 2, cy + side / 2)
        add(r) { c -> c.drawBitmap(sheet, Rect(i * sheet.height, 0, (i + 1) * sheet.height, sheet.height), r, if (lit) bright else sprite) }
    }

    /** Uma arte inteira num disco escuro, para se ler em qualquer cenário (achado, mapa). */
    fun badge(b: Bitmap, cx: Float, cy: Float, side: Float) {
        val rad = side * 0.62f
        add(RectF(cx - rad, cy - rad, cx + rad, cy + rad)) { c ->
            c.drawCircle(cx, cy, rad, bubble)
            val k = side * 0.8f / maxOf(b.width, b.height)
            c.drawBitmap(b, null, RectF(cx - b.width * k / 2, cy - b.height * k / 2, cx + b.width * k / 2, cy + b.height * k / 2), sprite)
        }
    }

    /** Balão com [say] em cima da criatura, sempre inteiro na tela. */
    fun say(say: String, x: Float, bottom: Float) {
        if (say != line) {
            line = say
            text.textSize = size * 0.125f
            val wide = minOf(w * 0.62f, Layout.getDesiredWidth(say, text) + 1).toInt()
            lineLayout = StaticLayout.Builder.obtain(say, 0, say.length, text, wide).setAlignment(Layout.Alignment.ALIGN_CENTER).build()
        }
        val l = lineLayout ?: return
        val pad = size * 0.09f
        val bw = l.width + pad * 2
        val left = (x * w - bw / 2).coerceIn(w * 0.03f, w * 0.97f - bw)
        val r = RectF(left, bottom - l.height - pad * 2, left + bw, bottom)
        add(r) { c ->
            c.drawRoundRect(r, pad * 1.4f, pad * 1.4f, bubble)
            c.save()
            c.translate(r.left + pad, r.top + pad)
            l.draw(c)
            c.restore()
        }
    }

    /** Os dois círculos que, segurados juntos, abrem o app. */
    fun marks(y: Float, held: Boolean) {
        val rad = WallpaperReactions.markRadius(w, h)
        ring.strokeWidth = rad * 0.14f
        for (m in WallpaperReactions.MARK_X) {
            val cx = m * w
            add(RectF(cx - rad * 1.2f, y - rad * 1.2f, cx + rad * 1.2f, y + rad * 1.2f)) { c ->
                c.drawCircle(cx, y, rad, ringFill)
                c.drawCircle(cx, y, rad, ring)
                c.drawCircle(cx, y, rad * (if (held) 0.7f else 0.25f), ring)
            }
        }
    }

    /** Pinta o que foi juntado em [ops]. Sem fundo pronto ou sem superfície, não faz nada. */
    fun flush(holder: SurfaceHolder) {
        val bg = background
        val now = Rect()
        for ((r, _) in ops) now.union(floor(r.left).toInt(), floor(r.top).toInt(), ceil(r.right).toInt(), ceil(r.bottom).toInt())
        if (full) dirty.set(0, 0, w, h) else { dirty.set(now); dirty.union(last) }
        val c = if (bg == null || dirty.isEmpty) null else try { holder.lockCanvas(dirty) } catch (e: IllegalStateException) { null }
        if (bg != null && c != null) {
            try {
                c.drawBitmap(bg, 0f, 0f, null)
                for ((_, draw) in ops) draw(c)
            } finally {
                holder.unlockCanvasAndPost(c)
            }
            last.set(now)
            full = false
        }
        ops.clear()
    }
}
