package com.soulmon.wallpaper

import com.soulmon.wallpaper.WallpaperScene.Pose
import com.soulmon.wallpaper.WallpaperScene.Rect

/**
 * Nível 3, a casa: a decoração que o jogador já equipou, no cenário dele, e o Soulmon usando as peças.
 * PURO, coberto por `WallpaperHomeTest`. A geometria dos espaços é a de `DECOR_SLOTS` (src/utils/petStage.ts).
 */
object WallpaperHome {
    /** `x` em fração da largura; `w`/`h` = a caixa desenhada no palco (arte × escala); `hang` = topo acima do chão, em alturas do pet. */
    private class Slot(val id: String, val x: Float, val w: Float, val h: Float, val hang: Float? = null)

    /** Na ordem de desenho: parede ao fundo, tapete, móveis. */
    private val SLOTS = listOf(
        Slot("wall", 0.68f, 140f, 100f, hang = 2.15f),
        Slot("rug", 0.50f, 260f, 40f),
        Slot("trophy", 0.47f, 80f, 88f),
        Slot("floor-left", 0.18f, 140f, 140f),
        Slot("floor-right", 0.84f, 120f, 130f),
    )
    /** Tamanho do pet no palco (`PET_RENDER`), a régua das caixas acima. */
    private const val STAGE_PET = 128f

    /** As peças com caixa própria no jogo (`slotParaItem`, petStage.ts), já na escala do palco. */
    private val OWN_BOX = mapOf(
        "furn-natal-pisca" to Slot("", 0.50f, 320f, 105f, hang = 2.7f),
        "furn-natal-caixa" to Slot("", 0.84f, 60f, 65f),
        "furn-ruinas-fiacao-com-musgo" to Slot("", 0.18f, 140f, 100f),
        "conq-vitrine" to Slot("", 0.47f, 66f, 115f),
        "conq-lampada" to Slot("", 0.84f, 75f, 175f),
        "conq-tapete" to Slot("", 0.50f, 260f, 48f),
        "conq-portal" to Slot("", 0.18f, 135f, 118f),
    )

    /** Peças em que ele senta: altura do assento em fração da altura da arte. */
    private val SEATS = mapOf("furn-sofa" to 0.42f, "furn-chair" to 0.36f, "conq-trono" to 0.34f)

    data class Placed(val slot: String, val id: String, val box: Rect)

    /** Onde ele para para usar uma peça. `lift` > 0 = sentado nela; senão fica ao lado, olhando para ela. */
    data class Spot(val x: Float, val lift: Float, val lookLeft: Boolean, val shine: Rect?)

    /** `espaço=id;espaço=id` (`wallpaperDecor`, SoulmonWidgetPlugin.ts) → mapa. Só os 5 espaços e ids com a forma da casa; o resto cai fora. */
    fun equipped(raw: String?): Map<String, String> {
        if (raw == null || raw.length > 1_000) return emptyMap()
        val given = raw.split(';').associate { it.substringBefore('=') to it.substringAfter('=', "") }
        return SLOTS.mapNotNull { s -> given[s.id]?.takeIf(WallpaperArt.ID::matches)?.let { s.id to it } }.toMap()
    }

    /** Encaixa cada arte (`size(id)` = largura e altura dela, `null` = sem arte) no seu espaço, apoiada no chão ou pendurada. */
    fun place(equipped: Map<String, String>, w: Int, h: Int, ground: Float, size: (String) -> Pair<Int, Int>?): List<Placed> {
        val pet = WallpaperScene.petSize(w, h)
        val floor = ground * h
        return SLOTS.mapNotNull { s ->
            val id = equipped[s.id] ?: return@mapNotNull null
            val (aw, ah) = size(id) ?: return@mapNotNull null
            // Peça em pé posta no tapete (árvore, cristal, caixa): caixa de móvel, centrada, e não a caixa deitada.
            val flat = s.id == "rug" && aw > ah * 3
            val own = OWN_BOX[id] ?: if (s.id == "rug" && !flat) SLOTS.last() else s
            val k = minOf(own.w / aw, own.h / ah) * pet / STAGE_PET
            val bw = aw * k
            val bh = ah * k
            val cx = ((if (own.hang != null) own.x else s.x) * w).coerceIn(bw / 2, maxOf(bw / 2, w - bw / 2))
            val bottom = when {
                own.hang != null -> floor - own.hang * pet + bh
                flat -> floor + bh * 0.6f
                else -> floor + pet * 0.02f
            }
            Placed(s.id, id, Rect(cx - bw / 2, bottom - bh, cx + bw / 2, bottom))
        }
    }

    fun spots(items: List<Placed>, w: Int, h: Int): List<Spot> {
        val pet = WallpaperScene.petSize(w, h)
        return items.filter { it.slot != "rug" && it.slot != "wall" }.map { p ->
            val cx = (p.box.l + p.box.r) / 2
            val seat = SEATS[p.id]
            if (seat != null) return@map Spot(cx / w, seat * p.box.h / pet, p.slot == "floor-right", null)
            val toRight = cx < w / 2f
            val x = if (toRight) p.box.r + pet * 0.25f else p.box.l - pet * 0.25f
            Spot((x / w).coerceIn(0.15f, 0.85f), 0f, toRight, p.box)
        }
    }

    /** Dorme no primeiro assento; sem nenhum, no meio. */
    fun sleeping(now: Long, spots: List<Spot>): Pose {
        val bed = spots.firstOrNull { it.lift > 0 } ?: return WallpaperScene.sleeping(now)
        return WallpaperScene.sleeping(now).copy(x = bed.x, lift = bed.lift, facingLeft = bed.lookLeft)
    }

    /** A caminhada normal, em que mais ou menos metade das paradas é numa peça da casa. */
    fun idle(now: Long, spots: List<Spot>): Pose {
        if (spots.isEmpty()) return WallpaperScene.wandering(now)
        val leg = Math.floorDiv(now, WallpaperScene.LEG_MS)
        val spot = spotOf(leg, spots)
        val pose = WallpaperScene.wandering(now) { spotOf(it, spots)?.x }
        if (spot == null || pose.moving) return pose
        val sinceStop = Math.floorMod(now, WallpaperScene.LEG_MS) - WallpaperScene.walkMs(leg) { spotOf(it, spots)?.x }
        val left = WallpaperScene.LEG_MS - Math.floorMod(now, WallpaperScene.LEG_MS)
        val up = minOf(sinceStop, left, HOP_MS).toFloat() / HOP_MS
        return pose.copy(lift = spot.lift * up, facingLeft = spot.lookLeft)
    }

    /** A peça que ele está admirando agora, para o brilho em cima dela, e há quantos ms. */
    fun admiring(now: Long, spots: List<Spot>): Pair<Rect, Long>? {
        if (spots.isEmpty()) return null
        val leg = Math.floorDiv(now, WallpaperScene.LEG_MS)
        val shine = spotOf(leg, spots)?.shine ?: return null
        val since = Math.floorMod(now, WallpaperScene.LEG_MS) - WallpaperScene.walkMs(leg) { spotOf(it, spots)?.x }
        return if (since in 0..SHINE_MS) shine to since else null
    }

    private fun spotOf(leg: Long, spots: List<Spot>): Spot? {
        if (WallpaperScene.noise(leg * 31 + 7) > 0.55f) return null
        return spots[(WallpaperScene.noise(leg * 17 + 3) * spots.size).toInt()]
    }

    private const val HOP_MS = 350L
    const val SHINE_MS = 2_400L
}
