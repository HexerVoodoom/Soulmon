package com.soulmon.wallpaper

import com.soulmon.wallpaper.Expedition.Trip
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import kotlin.math.abs

class ExpeditionTest {
    private val trips = (0..40).map { Trip("viagem-$it", 1_000_000L + it * 777) }

    @Test fun endsAfterTheDurationAndNeverGetsStuckWhenTheClockGoesBack() {
        val t = trips[0]
        assertFalse(Expedition.isBack(t, t.startedAt))
        assertFalse(Expedition.isBack(t, t.startedAt + Expedition.DURATION_MS - 1))
        assertTrue(Expedition.isBack(t, t.startedAt + Expedition.DURATION_MS))
        // Relógio recuado: um pouco não rende achado na hora; muito, a viagem se perde em vez de ficar presa.
        assertFalse(Expedition.isBack(t, t.startedAt - 1))
        assertEquals(Expedition.scene(t, t.startedAt), Expedition.scene(t, t.startedAt - 3_600_000))
        assertFalse(Expedition.isLost(t, t.startedAt - 3_600_000))
        assertTrue(Expedition.isLost(t, t.startedAt - 3 * 3_600_000L))
        assertEquals("2 h", Expedition.durationText(Expedition.remainingMs(t, t.startedAt)))
        assertEquals("1 h 20 min", Expedition.durationText(80 * 60_000L))
        assertEquals("1 min", Expedition.durationText(5))
    }

    @Test fun visitsEverySceneWithoutRepeatingInARow() {
        for (t in trips) {
            val seen = (0 until 12).map { Expedition.scene(t, t.startedAt + it * 600_000L) }
            assertEquals(Expedition.SCENES.toSet(), seen.toSet())
            for ((a, b) in seen.zipWithNext()) assertTrue(a != b)
        }
    }

    @Test fun moveWithoutJumpsInsideACycle() {
        for (t in trips.take(5)) {
            val shots = (0L until 40_000 step 66).map { Expedition.shot(t, t.startedAt + it) }
            for ((a, b) in shots.zipWithNext()) {
                assertTrue(abs(a.pet.x - b.pet.x) < 0.1f)
                if (a.foe != null && b.foe != null) assertTrue(abs(a.foe!!.x - b.foe!!.x) < 0.1f)
            }
            assertTrue("vence sempre", shots.any { it.won })
        }
    }

    @Test fun forbiddenCreaturesNeverShowUp() {
        val banned = Regex("^(igni|kaelen|thalindra|astrase)|^ashimp-rookie$|^cinderkit-champion$")
        for (f in Expedition.FOES) assertFalse(f, banned.containsMatchIn(f))
    }

    @Test fun findsAreMostlyCommonAndAlwaysValid() {
        val rar = List(10) { "common" } + List(10) { "rare" } + List(4) { "legendary" }
        val got = (0..2000).map { rar[Expedition.findIndex(Trip("x$it", 0), rar)] }.groupingBy { it }.eachCount()
        assertTrue("$got", got.getValue("common") > got.getValue("rare") && got.getValue("rare") > got.getValue("legendary"))
        assertEquals(0, Expedition.findIndex(trips[0], listOf("outra")))
    }
}
