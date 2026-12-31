package com.soulmon.wallpaper

import com.soulmon.wallpaper.WallpaperReactions.Kind
import com.soulmon.wallpaper.WallpaperReactions.Reaction
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import kotlin.math.abs

class WallpaperReactionsTest {
    @Test fun everyReactionStartsWhereHeIsAndHandsBackWithoutAJump() {
        for (kind in Kind.entries) for (start in 0L..60_000L step 1700) for (to in listOf(0.2f, 0.5f, 0.8f)) {
            val from = WallpaperScene.wandering(start).x
            val r = Reaction(kind, start, from, if (kind == Kind.VISIT) to else from)
            var last = from
            var now = start
            while (true) {
                val x = WallpaperReactions.pose(r, now, WallpaperScene::wandering)?.x ?: break
                assertTrue("$kind $start->$to salto em ${now - start}", abs(x - last) < 0.06f)
                last = x
                now += 66
                assertTrue("não termina", now - start < 30_000)
            }
            assertTrue("$kind $start->$to entrega longe", abs(WallpaperScene.wandering(now).x - last) < 0.06f)
        }
    }

    @Test fun cheersOnlyForSomethingNew() {
        assertFalse(WallpaperReactions.shouldCheer(null, 5, 0, 100_000))
        assertFalse(WallpaperReactions.shouldCheer(3, 3, 0, 100_000))
        assertFalse("virou o dia", WallpaperReactions.shouldCheer(3, 0, 0, 100_000))
        assertTrue(WallpaperReactions.shouldCheer(3, 4, 0, 100_000))
        assertFalse("acabou de comemorar", WallpaperReactions.shouldCheer(4, 5, 95_000, 100_000))
        assertTrue("relógio atrasado não trava", WallpaperReactions.shouldCheer(4, 5, 900_000, 100_000))
    }

    @Test fun onlyTwoFingersOnTheTwoMarksOpenTheApp() {
        val w = 1080; val h = 2400; val y = 1800f
        val l = WallpaperReactions.MARK_X[0] * w; val r = WallpaperReactions.MARK_X[1] * w
        assertTrue(WallpaperReactions.holdsBothMarks(floatArrayOf(l, r), floatArrayOf(y, y), w, h, y))
        assertTrue(WallpaperReactions.holdsBothMarks(floatArrayOf(r, l + 30), floatArrayOf(y, y - 30), w, h, y))
        assertFalse(WallpaperReactions.holdsBothMarks(floatArrayOf(l), floatArrayOf(y), w, h, y))
        assertFalse(WallpaperReactions.holdsBothMarks(floatArrayOf(l, l), floatArrayOf(y, y), w, h, y))
        assertFalse(WallpaperReactions.holdsBothMarks(floatArrayOf(l, 540f), floatArrayOf(y, y), w, h, y))
    }

    @Test fun reactionFromTheFutureIsIgnored() =
        assertNull(WallpaperReactions.pose(Reaction(Kind.PET, 10_000, 0.5f, 0.5f), 5_000, WallpaperScene::wandering))
}
