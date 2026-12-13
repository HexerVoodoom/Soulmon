package com.soulmon.widget

import com.soulmon.widget.WidgetEventQueue.Event
import org.junit.Assert.assertEquals
import org.junit.Test

/** Aba List do widget da Home (D-134): só nome e check; marca/desmarca na fila (parte pura). */
class WidgetListaTest {
    private val leite = WidgetHomeTasks.Item("a", "Leite", false, WidgetHomeTasks.KIND_LIST)
    private val pao = WidgetHomeTasks.Item("b", "Pão", true, WidgetHomeTasks.KIND_LIST)

    @Test fun sanitizeForcesListKindAndDropsJunk() {
        val out = WidgetLista.sanitize(listOf(leite, WidgetHomeTasks.Item("", "x", false), WidgetHomeTasks.Item("c", "  ", false), leite.copy(kind = "task"), pao))
        assertEquals(listOf("a", "b"), out.map { it.id })
        assertEquals(true, out.all { it.kind == WidgetHomeTasks.KIND_LIST })
        assertEquals(100, WidgetLista.sanitize((1..150).map { WidgetHomeTasks.Item("i$it", "x", false) }).size)
    }

    @Test fun lastTapWinsAndAnyDay() {
        var q = emptyList<Event>()
        q = WidgetEventQueue.enqueue(q, Event("e1", WidgetEventQueue.KIND_LIST_DONE, "a", "2026-12-13", 1))
        q = WidgetEventQueue.enqueue(q, Event("e2", WidgetEventQueue.KIND_LIST_UNDONE, "a", "2026-12-14", 2))
        assertEquals(listOf("e2"), q.map { it.eid })
        assertEquals(mapOf("a" to false), WidgetEventQueue.pendingList(q))
        assertEquals(listOf(leite.copy(done = true), pao), WidgetLista.withPending(listOf(leite, pao), mapOf("a" to true)))
    }

    @Test fun listEventsDoNotClashWithApptWithSameId() {
        var q = emptyList<Event>()
        q = WidgetEventQueue.enqueue(q, Event("e1", WidgetEventQueue.KIND_APPT_DONE, "a", "2026-12-13", 1))
        q = WidgetEventQueue.enqueue(q, Event("e2", WidgetEventQueue.KIND_LIST_DONE, "a", "2026-12-13", 2))
        assertEquals(listOf("e1", "e2"), q.map { it.eid })
    }

    @Test fun rowsHaveNoSectionsAndTabIsKnown() {
        assertEquals(listOf(WidgetAgenda.Row.Task(leite), WidgetAgenda.Row.Task(pao)), WidgetLista.rows(listOf(leite, pao)))
        assertEquals(WidgetLista.TAB_LIST, WidgetAgenda.normalizeTab("list"))
        assertEquals(WidgetAgenda.TAB_TODO, WidgetAgenda.normalizeTab("lixo"))
    }
}
