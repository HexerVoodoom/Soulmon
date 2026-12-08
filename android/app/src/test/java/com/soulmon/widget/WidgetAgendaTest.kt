package com.soulmon.widget

import com.soulmon.widget.WidgetAgenda.Item
import com.soulmon.widget.WidgetAgenda.Row
import com.soulmon.widget.WidgetEventQueue.Event
import org.junit.Assert.assertEquals
import org.junit.Test

/** Aba Agenda do widget da Home e o toque marca/desmarca na fila (parte pura). */
class WidgetAgendaTest {
    private val a = Item("a", "Dentista", 630, 690, false)
    private val b = Item("b", "Reunião", 840, 900, false)

    @Test fun groupsEarlierAndNextAndOpensOnNext() {
        val rows = WidgetAgenda.agendaRows(listOf(a, b), 720, 1, 2)
        assertEquals(listOf(Row.Header(1), Row.Appt(a, true), Row.Header(2), Row.Appt(b, false)), rows)
        assertEquals(2, WidgetAgenda.firstNextIndex(rows))
        assertEquals(0, WidgetAgenda.firstNextIndex(WidgetAgenda.agendaRows(listOf(b), 720, 1, 2)))
        assertEquals(listOf(Row.Header(1), Row.Appt(a, true), Row.Appt(b, true)), WidgetAgenda.agendaRows(listOf(a, b), 1000, 1, 2))
    }

    @Test fun sanitizeSortsAndDropsJunk() {
        val out = WidgetAgenda.sanitize(listOf(b, a, Item("", "x", 1, 2, false), Item("c", "  ", 1, 2, false), Item("d", "x", -1, 2, false), a))
        assertEquals(listOf("a", "b"), out.map { it.id })
    }

    @Test fun todoSplitsTasksAndHabits() {
        val t = WidgetHomeTasks.Item("t", "Conta", false)
        val h = WidgetHomeTasks.Item("h", "Journal", false, WidgetHomeTasks.KIND_HABIT, habitSection = true)
        assertEquals(listOf(Row.Header(1), Row.Task(t), Row.Header(2), Row.Task(h)), WidgetAgenda.todoRows(listOf(h, t), 1, 2))
        assertEquals(listOf(Row.Header(2), Row.Task(h)), WidgetAgenda.todoRows(listOf(h), 1, 2))
    }

    @Test fun lastTapWinsAndOnlyToday() {
        var q = emptyList<Event>()
        q = WidgetEventQueue.enqueue(q, Event("e1", WidgetEventQueue.KIND_APPT_DONE, "a", "2026-12-08", 1))
        q = WidgetEventQueue.enqueue(q, Event("e2", WidgetEventQueue.KIND_APPT_UNDONE, "a", "2026-12-08", 2))
        assertEquals(listOf("e2"), q.map { it.eid })
        assertEquals(mapOf("a" to false), WidgetEventQueue.pendingAppt(q, "2026-12-08"))
        assertEquals(emptyMap<String, Boolean>(), WidgetEventQueue.pendingAppt(q, "2026-12-09"))
        assertEquals(listOf(a.copy(done = true), b), WidgetAgenda.withPending(listOf(a, b), mapOf("a" to true)))
        assertEquals("09:05", WidgetAgenda.hhmm(545))
    }

    @Test fun tabDefaultsToTodo() {
        assertEquals(WidgetAgenda.TAB_TODO, WidgetAgenda.normalizeTab(null))
        assertEquals(WidgetAgenda.TAB_AGENDA, WidgetAgenda.normalizeTab("agenda"))
    }

    @Test fun dayShapeAndAllPast() {
        assertEquals(true, WidgetAgenda.isDay("2026-12-08"))
        assertEquals(false, WidgetAgenda.isDay("08/12/2026"))
        assertEquals(true, WidgetAgenda.allPast(listOf(a, b), 1000))
        assertEquals(false, WidgetAgenda.allPast(listOf(a, b), 720))
        assertEquals(false, WidgetAgenda.allPast(emptyList(), 720))
    }
}
