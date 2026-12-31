package com.soulmon.wallpaper

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import kotlin.math.abs

class WallpaperSceneTest {
    private val screens = listOf(1080 to 2400, 720 to 1280, 1600 to 2560, 2400 to 1080)

    @Test fun artCoversTheWidthAndPutsItsGroundOnTheChosenHeight() {
        for ((w, h) in screens) for (g in listOf(0.5f, 0.72f, 0.86f)) {
            val r = WallpaperScene.artRect(w, h, 720, 648, g)
            assertTrue(r.l <= 0.5f && r.r >= w - 0.5f)
            assertEquals(h * g, r.t + r.h * WallpaperScene.ART_GROUND, 1f)
            assertEquals(720f / 648f, r.w / r.h, 0.01f)
        }
    }

    @Test fun petNeverLeavesTheScreenAndNeverJumpsBetweenFrames() {
        var last = WallpaperScene.wandering(0).x
        for (ms in 0L..600_000L step 66) {
            val x = WallpaperScene.wandering(ms).x
            assertTrue(x in 0.19f..0.81f)
            assertTrue("salto em $ms", abs(x - last) < 0.03f)
            last = x
        }
    }

    @Test fun petActuallyWalksAndFacesWhereItGoes() {
        val poses = (0L..600_000L step 66).map { WallpaperScene.wandering(it) }
        assertTrue(poses.maxOf { it.x } - poses.minOf { it.x } > 0.3f)
        for ((a, b) in poses.zipWithNext()) if (a.walking && b.walking && abs(b.x - a.x) > 0.001f && a.facingLeft == b.facingLeft)
            assertEquals(b.x < a.x, b.facingLeft)
    }

    @Test fun nightAndSleepFollowTheClock() {
        assertTrue(WallpaperScene.isDay(6) && WallpaperScene.isDay(17))
        assertFalse(WallpaperScene.isDay(5) || WallpaperScene.isDay(18))
        assertTrue(WallpaperScene.isSleeping(22) && WallpaperScene.isSleeping(0) && WallpaperScene.isSleeping(5))
        assertFalse(WallpaperScene.isSleeping(6) || WallpaperScene.isSleeping(21))
        assertFalse(WallpaperScene.sleeping(1234).walking)
    }

    @Test fun powerSavingStopsTheLoopAndHeightIsClamped() {
        assertNull(WallpaperScene.frameDelayMs(sleeping = false, moving = true, still = true))
        val d = { asleep: Boolean, moving: Boolean -> WallpaperScene.frameDelayMs(asleep, moving, false)!! }
        assertTrue(d(true, false) > d(false, false) && d(false, false) > d(false, true))
        assertEquals(WallpaperScene.GROUND_DEFAULT, WallpaperScene.ground(Float.NaN), 0f)
        assertEquals(WallpaperScene.GROUND_MAX, WallpaperScene.ground(9f), 0f)
    }
}
