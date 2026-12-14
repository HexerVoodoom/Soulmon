package com.soulmon.widget

import org.json.JSONArray
import org.json.JSONObject

/**
 * Aba Agenda do widget grande da Home (dono, 08/12/2026): os compromissos de HOJE que o app manda (`agenda_json`,
 * `widgetAgendaList` no TS), por horário. Passou (fim <= agora) = apagado, mas continua marcável. O check vale só no dia
 * e não paga nada: vira `appt_done`/`appt_undone` na fila ([WidgetEventQueue]). Parte pura coberta por `WidgetAgendaTest`.
 */
object WidgetAgenda {
    const val KIND_APPT = "appt"
    const val TAB_TODO = "todo"
    const val TAB_AGENDA = "agenda"

    data class Item(val id: String, val name: String, val start: Int, val end: Int, val done: Boolean) {
        fun past(nowMin: Int) = end <= nowMin
    }

    /** Uma linha da lista: título de seção (`header`, id de string) ou item. */
    sealed class Row {
        data class Header(val label: Int) : Row()
        data class Task(val item: WidgetHomeTasks.Item) : Row()
        data class Appt(val item: Item, val past: Boolean) : Row()
    }

    fun sanitize(items: List<Item>): List<Item> =
        items.asSequence()
            .map { it.copy(id = it.id.trim(), name = it.name.replace(Regex("\\s+"), " ").trim().take(WidgetHomeTasks.MAX_NAME)) }
            .filter { it.id.isNotEmpty() && it.id.length <= WidgetHomeTasks.MAX_ID && it.name.isNotEmpty() && it.start in 0..1440 && it.end in 0..1440 }
            .distinctBy { it.id }
            .sortedBy { it.start }
            .take(WidgetHomeTasks.MAX_ITEMS)
            .toList()

    /** O último toque ainda na fila manda (`ref` -> feito?) até o app drenar. */
    fun withPending(items: List<Item>, pending: Map<String, Boolean>): List<Item> =
        items.map { pending[it.id]?.let { d -> it.copy(done = d) } ?: it }

    /** Agenda: "Antes" (já passou) e "Próximos"; grupo vazio não ganha título. */
    fun agendaRows(items: List<Item>, nowMin: Int, earlier: Int, next: Int): List<Row> {
        val (past, coming) = items.partition { it.past(nowMin) }
        return (if (past.isEmpty()) emptyList() else listOf(Row.Header(earlier)) + past.map { Row.Appt(it, true) }) +
            (if (coming.isEmpty()) emptyList() else listOf(Row.Header(next)) + coming.map { Row.Appt(it, false) })
    }

    /** To Do: Tasks e Habits separados por título; seção vazia some. */
    fun todoRows(items: List<WidgetHomeTasks.Item>, tasks: Int, habits: Int): List<Row> {
        val (h, t) = items.partition { it.habitSection }
        return (if (t.isEmpty()) emptyList() else listOf(Row.Header(tasks)) + t.map { Row.Task(it) }) +
            (if (h.isEmpty()) emptyList() else listOf(Row.Header(habits)) + h.map { Row.Task(it) })
    }

    /** Onde a lista abre: o primeiro "Próximos" (os de antes ficam acima, rolando). */
    fun firstNextIndex(rows: List<Row>): Int = rows.indexOfFirst { it is Row.Appt && !it.past }.let { if (it > 0) it - 1 else 0 }

    fun isDay(s: String?): Boolean = s != null && Regex("^\\d{4}-\\d{2}-\\d{2}$").matches(s)

    /** Agenda com itens e todos já passaram: o rodapé "Nada mais hoje" aparece. */
    fun allPast(items: List<Item>, nowMin: Int): Boolean = items.isNotEmpty() && items.all { it.past(nowMin) }

    const val PLAN_DAY_URL = "soulmon://planejar-dia"

    fun normalizeTab(tab: String?): String = when (tab) {
        TAB_AGENDA -> TAB_AGENDA
        WidgetLista.TAB_LIST -> WidgetLista.TAB_LIST
        else -> TAB_TODO
    }

    fun hhmm(min: Int): String = "%02d:%02d".format(min / 60 % 24, min % 60)

    object Json {
        fun parse(json: String?): List<Item> {
            if (json.isNullOrBlank()) return emptyList()
            return try {
                val arr = JSONArray(json)
                (0 until arr.length()).mapNotNull { i ->
                    val o = arr.optJSONObject(i) ?: return@mapNotNull null
                    Item(o.optString("id", ""), o.optString("name", ""), o.optInt("start", -1), o.optInt("end", -1), o.optBoolean("done", false))
                }
            } catch (e: Exception) {
                emptyList()
            }
        }

        fun toJson(items: List<Item>): String {
            val arr = JSONArray()
            for (it in items) arr.put(JSONObject().put("id", it.id).put("name", it.name).put("start", it.start).put("end", it.end).put("done", it.done))
            return arr.toString()
        }
    }
}
