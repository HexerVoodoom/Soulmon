package com.soulmon.wallpaper

import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.sin

/**
 * Geometria e movimento do papel de parede vivo. PURO (sem Android), coberto por `WallpaperSceneTest`.
 * Tudo é função do RELÓGIO: nada anda com a tela apagada, e ao voltar a criatura está onde deveria estar.
 */
object WallpaperScene {
    /** Linha do chão, em fração da altura da arte (`GROUND_Y` de src/utils/petStage.ts). */
    const val ART_GROUND = 0.74f
    /** Quanto da altura da tela a arte cobre; o resto acima dela é a cor do topo da própria arte. */
    private const val ART_COVER = 0.72f

    /** Altura do chão na tela, escolhida pela pessoa por causa dos ícones. */
    const val GROUND_MIN = 0.50f
    const val GROUND_MAX = 0.86f
    const val GROUND_DEFAULT = 0.72f

    const val FPS_MOVING = 15
    const val FPS_RESTING = 8
    const val FPS_ASLEEP = 5

    fun ground(pref: Float): Float = if (pref.isNaN()) GROUND_DEFAULT else pref.coerceIn(GROUND_MIN, GROUND_MAX)

    /** Mesmo corte de `turnoDaArte` (src/utils/fundoHorario.ts). */
    fun isDay(hour: Int) = hour in 6..17

    /** O Soulmon dorme das 22h às 6h do aparelho. */
    fun isSleeping(hour: Int) = hour >= 22 || hour < 6

    data class Rect(val l: Float, val t: Float, val r: Float, val b: Float) {
        val w get() = r - l
        val h get() = b - t
    }

    /** Onde a arte (`artW` x `artH`) entra na tela: cobre a largura inteira, com o chão dela em [ground]. */
    fun artRect(w: Int, h: Int, artW: Int, artH: Int, ground: Float): Rect {
        val scale = max(h * ART_COVER / artH, w.toFloat() / artW)
        val aw = artW * scale
        val ah = artH * scale
        val top = h * ground - ah * ART_GROUND
        return Rect((w - aw) / 2, top, (w + aw) / 2, top + ah)
    }

    fun petSize(w: Int, h: Int): Float = minOf(w * 0.34f, h * 0.22f)

    /** `x` = centro em fração da largura; `lift` = quanto sai do chão, em fração do tamanho dela. */
    data class Pose(val x: Float, val lift: Float, val scaleX: Float, val scaleY: Float, val tilt: Float, val facingLeft: Boolean, val moving: Boolean)

    const val LEG_MS = 14_000L
    private const val X_MIN = 0.2f
    private const val X_MAX = 0.8f

    /** Sorteio estável em [0, 1) para a etapa `n`. */
    fun noise(n: Long): Float {
        var z = n * -0x61c8864680b583ebL
        z = (z xor (z ushr 30)) * -0x40a7b892e31b1a47L
        z = (z xor (z ushr 27)) * -0x6b2fb644ecceee15L
        return ((z xor (z ushr 31)) ushr 40).toFloat() / (1L shl 24)
    }

    private fun stopOf(leg: Long, fixed: (Long) -> Float?) = fixed(leg) ?: (X_MIN + (X_MAX - X_MIN) * noise(leg))

    /** Quanto tempo da etapa ele passa andando. */
    fun walkMs(leg: Long, fixed: (Long) -> Float? = { null }) =
        2500 + (abs(stopOf(leg, fixed) - stopOf(leg - 1, fixed)) * 9000).toLong()

    private fun smooth(t: Float) = t * t * (3 - 2 * t)

    fun sleeping(nowMs: Long): Pose {
        val b = sin(2 * PI * (nowMs % 4800) / 4800).toFloat()
        return Pose(0.5f, 0f, 1.06f - 0.015f * b, 0.86f + 0.03f * b, 0f, false, false)
    }

    /** Anda até o próximo ponto e descansa ali, respirando, até a etapa acabar. [fixed] = parada marcada de uma etapa (peça da casa). */
    fun wandering(nowMs: Long, fixed: (Long) -> Float? = { null }): Pose {
        val leg = Math.floorDiv(nowMs, LEG_MS)
        val from = stopOf(leg - 1, fixed)
        val to = stopOf(leg, fixed)
        val walkMs = walkMs(leg, fixed)
        val t = Math.floorMod(nowMs, LEG_MS)
        return if (t < walkMs) walking(nowMs, from + (to - from) * smooth(t.toFloat() / walkMs), to < from)
        else resting(nowMs, to, to < from)
    }

    /** Muito tempo sem comer: murcho e devagar para respirar. Nunca é bronca, só aparência. */
    fun droopy(p: Pose) = if (p.moving) p else p.copy(scaleX = p.scaleX * 1.03f, scaleY = p.scaleY * 0.93f)

    fun walking(nowMs: Long, x: Float, left: Boolean): Pose {
        val step = sin(2 * PI * (nowMs % 560) / 560).toFloat()
        val hop = abs(step)
        return Pose(x, hop * 0.05f, 1.02f - 0.03f * hop, 0.98f + 0.04f * hop, step * 3f, left, true)
    }

    fun resting(nowMs: Long, x: Float, left: Boolean): Pose {
        val b = sin(2 * PI * (nowMs % 2800) / 2800).toFloat()
        return Pose(x, 0f, 1f - 0.012f * b, 1f + 0.022f * b, 0f, left, false)
    }

    /** Espera até o próximo quadro; `null` = parado (economia de bateria ou animações desligadas no aparelho). */
    fun frameDelayMs(sleeping: Boolean, moving: Boolean, still: Boolean): Long? = when {
        still -> null
        sleeping -> 1000L / FPS_ASLEEP
        moving -> 1000L / FPS_MOVING
        else -> 1000L / FPS_RESTING
    }
}
