package com.soulmon.wallpaper

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Shader
import org.json.JSONObject
import java.util.Locale

/** Leitura da arte embutida (`assets/wallpaper/`, gerada por tools/gen-wallpaper-art.mjs). Só roda fora do desenho. */
class WallpaperArt(private val context: Context) {
    private val index by lazy { JSONObject(context.assets.open("$DIR/finds.json").bufferedReader().use { it.readText() }) }
    private val aliases by lazy { index.getJSONObject("aliases") }

    fun bitmap(path: String): Bitmap? = try {
        context.assets.open("$DIR/$path.webp").use { BitmapFactory.decodeStream(it) }
    } catch (e: java.io.IOException) {
        null
    }

    /** O id que tem arte própria (cenários e peças do trimestre usam a pintura de outro). */
    fun artId(id: String): String = aliases.optString(id, id)

    data class Find(val id: String, val rarity: String, val title: String, val text: String)

    /** Os achados do jogo (`wallpaper/finds.json`), no idioma do aparelho. */
    val finds by lazy {
        val lang = if (Locale.getDefault().language == "pt") "Pt" else "En"
        val a = index.getJSONArray("finds")
        (0 until a.length()).map(a::getJSONObject).map { Find(it.getString("id"), it.getString("rarity"), it.getString("title$lang"), it.getString("text$lang")) }
    }

    /** O cenário no turno; sem a variante do turno usa a outra, e sem cenário nenhum, o quarto grátis. */
    fun scene(id: String?, day: Boolean): Bitmap {
        val turns = if (day) listOf("dia", "noite") else listOf("noite", "dia")
        val ids = listOfNotNull(id?.takeIf { it.isNotEmpty() && ID.matches(it) }?.let(::artId), DEFAULT_SCENE)
        for (i in ids) for (t in turns) bitmap("bg/$i-$t")?.let { return it }
        error("cenário padrão ausente")
    }

    /** O fundo pronto na resolução da tela: a arte com o chão em [ground], as pontas emendadas na cor dela e a decoração já pintada. */
    fun background(scene: Bitmap, w: Int, h: Int, ground: Float, decor: List<Pair<Bitmap, WallpaperScene.Rect>> = emptyList()): Bitmap {
        val out = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val c = Canvas(out)
        val r = WallpaperScene.artRect(w, h, scene.width, scene.height, ground)
        val top = edgeColor(scene, 2)
        val bottom = edgeColor(scene, scene.height - 3)
        c.drawColor(top)
        val p = Paint(Paint.FILTER_BITMAP_FLAG)
        c.drawBitmap(scene, null, RectF(r.l, r.t, r.r, r.b), p)
        val fade = r.h * 0.16f
        if (r.t > 0) fill(c, p, w, r.t - 1, r.t + fade, top, true)
        if (r.b < h) {
            fill(c, p, w, r.b - fade / 2, r.b + 1, bottom, false)
            p.shader = null
            p.color = bottom
            c.drawRect(0f, r.b, w.toFloat(), h.toFloat(), p)
        }
        p.shader = null
        p.alpha = 255
        for ((b, box) in decor) c.drawBitmap(b, null, RectF(box.l, box.t, box.r, box.b), p)
        return out
    }

    private fun fill(c: Canvas, p: Paint, w: Int, from: Float, to: Float, color: Int, solidFirst: Boolean) {
        val clear = color and 0x00FFFFFF
        p.shader = LinearGradient(0f, from, 0f, to, if (solidFirst) color else clear, if (solidFirst) clear else color, Shader.TileMode.CLAMP)
        c.drawRect(0f, from, w.toFloat(), to, p)
    }

    private fun edgeColor(b: Bitmap, y: Int): Int {
        val row = IntArray(b.width)
        b.getPixels(row, 0, b.width, 0, y, b.width, 1)
        return Color.rgb(row.sumOf { Color.red(it) } / row.size, row.sumOf { Color.green(it) } / row.size, row.sumOf { Color.blue(it) } / row.size)
    }

    /** Tira a margem transparente: os pés da criatura ficam na borda de baixo do bitmap. */
    fun trimmed(b: Bitmap): Bitmap {
        val px = IntArray(b.width * b.height)
        b.getPixels(px, 0, b.width, 0, 0, b.width, b.height)
        var l = b.width; var t = b.height; var r = -1; var bot = -1
        for (y in 0 until b.height) for (x in 0 until b.width) if (px[y * b.width + x] ushr 24 > 40) {
            if (x < l) l = x
            if (x > r) r = x
            if (y < t) t = y
            bot = y
        }
        return if (r < 0) b else Bitmap.createBitmap(b, l, t, r - l + 1, bot - t + 1)
    }

    companion object {
        private const val DIR = "wallpaper"
        const val DEFAULT_SCENE = "bg-room"
        val ID = Regex("^[a-z0-9][a-z0-9-]{1,63}$")
    }
}
