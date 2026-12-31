package com.soulmon.wallpaper

import com.soulmon.wallpaper.WallpaperScene.Pose
import kotlin.math.PI
import kotlin.math.sin

/**
 * Nível 3, a exploração: o Soulmon viaja por cenários e vence criaturas enquanto a pessoa usa o celular.
 * PURO, coberto por `ExpeditionTest`. Tudo sai da semente e da hora de partida: nada roda em segundo plano, e ao
 * ligar a tela a viagem está onde deveria estar. Ele nunca perde nem se machuca.
 */
object Expedition {
    data class Trip(val id: String, val startedAt: Long) {
        val seed = id.hashCode().toLong()

        /** Relógio recuado um pouco depois da partida conta como zero, nunca negativo. */
        fun elapsed(now: Long) = (now - startedAt).coerceAtLeast(0)
    }

    const val DURATION_MS = 2 * 3_600_000L
    private const val SCENE_MS = 10 * 60_000L
    private const val CYCLE_MS = 40_000L

    /** Cenários gratuitos. */
    val SCENES = listOf("bg-forest", "bg-lakeside", "bg-cavernas", "bg-campina", "bg-desert", "bg-snow")
    val FOES = listOf("blightmite-rookie", "glitchloc-rookie", "starmite-rookie", "voidwisp-rookie", "rotwing-rookie",
        "cometail-rookie", "nebuleech-champion", "tailhorn-rookie")

    fun isBack(trip: Trip, now: Long) = trip.elapsed(now) >= DURATION_MS

    /** Relógio recuado muito além da partida: a viagem ficaria presa, então ele volta sem achado. */
    fun isLost(trip: Trip, now: Long) = trip.startedAt - now > DURATION_MS

    fun remainingMs(trip: Trip, now: Long) = (DURATION_MS - trip.elapsed(now)).coerceAtLeast(0)

    /** "1 h 20 min", igual nos dois idiomas; nunca "0 min". */
    fun durationText(ms: Long): String {
        val min = ((ms + 59_999) / 60_000).coerceAtLeast(1)
        return if (min >= 60) "${min / 60} h" + (if (min % 60 > 0) " ${min % 60} min" else "") else "$min min"
    }

    private fun pick(n: Int, k: Long) = (WallpaperScene.noise(k) * n).toInt().coerceIn(0, n - 1)

    /** Passa por todos, num sentido ou no outro, a partir de um sorteado. */
    fun scene(trip: Trip, now: Long): String {
        val step = trip.elapsed(now) / SCENE_MS
        val first = pick(SCENES.size, trip.seed)
        val jump = if (pick(2, trip.seed + 1) == 0) 1 else SCENES.size - 1
        return SCENES[((first + step * jump) % SCENES.size).toInt()]
    }

    fun foeAt(trip: Trip, now: Long): String = FOES[pick(FOES.size, trip.seed + trip.elapsed(now) / CYCLE_MS * 13 + 5)]

    /** `hit` em 0..1 = centelha do golpe (`hitFoe` diz em quem); `foe` = `null` quando não há adversária em cena. */
    data class Shot(val pet: Pose, val foe: Pose?, val foeAlpha: Float, val hit: Float?, val hitFoe: Boolean, val won: Boolean)

    private const val PET_X = 0.30f
    private const val FOE_X = 0.74f

    /** Um ciclo: chega andando, a criatura aparece, quatro trocas de golpe, vitória, segue viagem. */
    fun shot(trip: Trip, now: Long): Shot {
        val t = trip.elapsed(now) % CYCLE_MS
        fun part(from: Long, to: Long) = ((t - from).toFloat() / (to - from)).coerceIn(0f, 1f)
        fun lerp(a: Float, b: Float, k: Float) = a + (b - a) * k
        val stand = WallpaperScene.resting(now, PET_X, false)
        val foeStand = WallpaperScene.resting(now + 900, FOE_X, true)
        return when {
            t < 13_000 -> Shot(WallpaperScene.walking(now, lerp(-0.25f, PET_X, part(0, 13_000)), false), null, 0f, null, false, false)
            t < 15_500 -> Shot(stand, WallpaperScene.walking(now, lerp(1.25f, FOE_X, part(13_000, 15_500)), true), 1f, null, false, false)
            t < 27_500 -> {
                val r = (t - 15_500) % 3_000
                val mine = lunge(r, 300)
                val hers = lunge(r, 1_800)
                val hit = when (r) {
                    in 550L..950L -> (r - 550) / 400f
                    in 2_050L..2_450L -> (r - 2_050) / 400f
                    else -> null
                }
                val hitFoe = r < 1_500
                val shake = if (hit != null) 4f * sin(hit * 6 * PI).toFloat() else 0f
                Shot(stand.copy(x = PET_X + 0.20f * mine, lift = 0.10f * mine, tilt = if (hitFoe) 0f else shake, moving = true),
                    foeStand.copy(x = FOE_X - 0.18f * hers, lift = 0.08f * hers, tilt = if (hitFoe) shake else 0f), 1f, hit, hitFoe, false)
            }
            t < 29_500 -> {
                val k = part(27_500, 29_500)
                Shot(stand.copy(moving = true), foeStand.copy(tilt = 25f * k, scaleY = 1f - 0.4f * k), 1f - k, null, true, false)
            }
            t < 33_000 -> Shot(stand.copy(lift = 0.22f * kotlin.math.abs(sin((t - 29_500) * PI / 500)).toFloat(), moving = true), null, 0f, null, false, true)
            else -> Shot(WallpaperScene.walking(now, lerp(PET_X, 1.25f, part(33_000, CYCLE_MS)), false), null, 0f, null, false, false)
        }
    }

    /** Investida: 0 → 1 → 0 em meio segundo a partir de [at]. */
    private fun lunge(r: Long, at: Long) = if (r in at..at + 500) sin((r - at) * PI / 500).toFloat() else 0f

    /** O achado da volta. Comum 70%, raro 25%, lendário 5%. [rarities] = a raridade de cada achado do catálogo. */
    fun findIndex(trip: Trip, rarities: List<String>): Int {
        val roll = WallpaperScene.noise(trip.seed + 99)
        val want = if (roll < 0.70f) "common" else if (roll < 0.95f) "rare" else "legendary"
        val pool = rarities.indices.filter { rarities[it] == want }.ifEmpty { rarities.indices.toList() }
        return pool[pick(pool.size, trip.seed + 100)]
    }
}
