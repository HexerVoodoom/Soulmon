package com.soulmon.wallpaper

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import kotlin.math.abs

class WallpaperHomeTest {
    private val house = mapOf("rug" to "furn-rug", "floor-left" to "furn-sofa", "floor-right" to "furn-lamp", "wall" to "furn-window")

    @Test fun keepsOnlyTheFiveSlotsWithCleanIds() {
        assertEquals(mapOf("rug" to "furn-rug"), WallpaperHome.equipped("rug=furn-rug;floor-left=../../x;trophy=;outra=furn-sofa;wall"))
        for (bad in listOf(null, "", "lixo", "rug=A B", "rug=" + "x".repeat(2000))) assertTrue(WallpaperHome.equipped(bad).isEmpty())
    }

    @Test fun piecesStandOnTheFloorInsideTheScreen() {
        for ((w, h) in listOf(1080 to 2400, 720 to 1280, 2400 to 1080)) {
            val placed = WallpaperHome.place(house, w, h, 0.72f) { if (it == "furn-rug") 260 to 40 else 200 to 220 }
            assertEquals(4, placed.size)
            for (p in placed) assertTrue("${p.id} ${p.box}", p.box.l >= -1 && p.box.r <= w + 1)
            assertEquals(h * 0.72f, placed.first { it.slot == "floor-left" }.box.b, h * 0.02f)
        }
        val tree = WallpaperHome.place(mapOf("rug" to "furn-tree"), 1080, 2400, 0.72f) { 200 to 220 }.single().box
        assertTrue("peça em pé no tapete não achata nem afunda", tree.h > WallpaperScene.petSize(1080, 2400) * 0.8f && tree.b < 2400 * 0.73f)
        assertTrue("sem arte = sem peça", WallpaperHome.place(house, 1080, 2400, 0.72f) { null }.isEmpty())
    }

    @Test fun usesTheFurnitureAndNeverJumps() {
        val spots = WallpaperHome.spots(WallpaperHome.place(house, 1080, 2400, 0.72f) { 200 to 220 }, 1080, 2400)
        assertEquals(2, spots.size)
        var last = WallpaperHome.idle(0, spots)
        var seated = 0
        for (ms in 66L..900_000L step 66) {
            val p = WallpaperHome.idle(ms, spots)
            assertTrue("salto em $ms", abs(p.x - last.x) < 0.03f && abs(p.lift - last.lift) < 0.15f)
            if (p.lift > 0.2f) seated++
            last = p
        }
        assertTrue("sentou no sofá", seated > 100)
        assertTrue((0L..600_000L step 100).any { WallpaperHome.admiring(it, spots) != null })
        assertTrue(WallpaperHome.sleeping(0, spots).lift > 0)
        assertEquals(WallpaperScene.wandering(5_000), WallpaperHome.idle(5_000, emptyList()))
    }
}
