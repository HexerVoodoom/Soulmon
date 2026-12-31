package com.soulmon.wallpaper

import com.soulmon.wallpaper.WallpaperScene.Pose
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.hypot
import kotlin.math.sin

/** Nível 2: o Soulmon responde ao toque e comemora tarefa concluída. PURO, coberto por `WallpaperReactionsTest`. */
object WallpaperReactions {
    enum class Kind(val holdMs: Long, val hops: Int, val height: Float) {
        /** Toque em cima dele. */
        PET(3_500, 2, 0.14f),
        /** Uma tarefa nova apareceu concluída. */
        CHEER(4_500, 6, 0.30f),
        /** Toque em outro ponto da tela: ele vai até lá olhar. */
        VISIT(2_500, 1, 0.08f),
    }

    data class Reaction(val kind: Kind, val at: Long, val from: Float, val to: Float) {
        val goMs = if (from == to) 0L else 300 + (abs(to - from) * 2600).toLong()
        val holdUntil = at + goMs + kind.holdMs
    }

    private const val HOP_MS = 420L

    /** Vai, fica (pulando no começo) e volta para onde [idle] estaria. `null` = acabou, vale [idle]. */
    fun pose(r: Reaction, now: Long, idle: (Long) -> Pose): Pose? {
        val t = now - r.at
        if (t < 0) return null
        if (t < r.goMs) return WallpaperScene.walking(now, lerp(r.from, r.to, t.toFloat() / r.goMs), r.to < r.from)
        if (now < r.holdUntil) {
            val rest = WallpaperScene.resting(now, r.to, r.to < r.from)
            val h = t - r.goMs
            if (h >= HOP_MS * r.kind.hops) return rest
            return rest.copy(lift = r.kind.height * sin(PI * (h % HOP_MS) / HOP_MS).toFloat(), moving = true)
        }
        // Volta para onde ele estaria AO CHEGAR, para não dar salto quando a caminhada normal reassume.
        var end = r.holdUntil
        repeat(3) { end = r.holdUntil + 200 + (abs(idle(end).x - r.to) * 5200).toLong() }
        if (now >= end) return null
        val target = idle(end).x
        return WallpaperScene.walking(now, lerp(r.to, target, (now - r.holdUntil).toFloat() / (end - r.holdUntil)), target < r.to)
    }

    private fun lerp(a: Float, b: Float, t: Float) = a + (b - a) * t

    /** [seen] = a contagem que o papel de parede já viu; `null` = primeira leitura, que nunca comemora. */
    fun shouldCheer(seen: Int?, done: Int, lastCheerAt: Long, now: Long) =
        seen != null && done > seen && now - lastCheerAt !in 0 until CHEER_GAP_MS

    const val CHEER_GAP_MS = 20_000L

    /** Os dois pontos que, segurados com dois dedos, abrem o app. Toque simples nunca abre. */
    val MARK_X = floatArrayOf(0.16f, 0.84f)
    const val MARK_SHOW_MS = 4_000L
    const val MARK_HOLD_MS = 600L

    fun markRadius(w: Int, h: Int) = minOf(w, h) * 0.06f

    /** Um dedo em cada marca? A área de toque é o dobro do desenho. */
    fun holdsBothMarks(xs: FloatArray, ys: FloatArray, w: Int, h: Int, markY: Float): Boolean {
        if (xs.size != 2) return false
        fun on(finger: Int, mark: Int) = hypot(xs[finger] - MARK_X[mark] * w, ys[finger] - markY) <= markRadius(w, h) * 2
        return (on(0, 0) && on(1, 1)) || (on(0, 1) && on(1, 0))
    }
}
