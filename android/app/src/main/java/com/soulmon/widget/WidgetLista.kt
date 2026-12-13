package com.soulmon.widget

import org.json.JSONArray
import org.json.JSONObject

/**
 * Aba List do widget grande da Home (D-134, dono 12/12/2026): a lista de compras que o app manda (`lista_json`,
 * `widgetListaList` no TS). Só nome e check; marcar RISCA a linha e dá para desmarcar. Não é por dia (sem `day_ends_at`).
 * O toque vira `list_done`/`list_undone` na fila ([WidgetEventQueue]); o app aplica ao abrir. Parte pura coberta por `WidgetListaTest`.
 */
object WidgetLista {
    const val TAB_LIST = "list"
    /** Mesmo deep link de `WIDGET_LIST_URL` (TS): abre a Lista no jogo. */
    const val EDIT_URL = "soulmon://lista"

    /** Mesmo teto de `LISTA_MAX_ITEMS` / `LISTA_MAX_NAME` (TS). */
    const val MAX_ITEMS = 100
    const val MAX_NAME = 60

    fun sanitize(items: List<WidgetHomeTasks.Item>): List<WidgetHomeTasks.Item> =
        items.asSequence()
            .map { it.copy(id = it.id.trim(), name = it.name.replace(Regex("\\s+"), " ").trim().take(MAX_NAME), kind = WidgetHomeTasks.KIND_LIST) }
            .filter { it.id.isNotEmpty() && it.id.length <= WidgetHomeTasks.MAX_ID && it.name.isNotEmpty() }
            .distinctBy { it.id }
            .take(MAX_ITEMS)
            .toList()

    /** O último toque ainda na fila manda (`ref` -> feito?) até o app drenar. */
    fun withPending(items: List<WidgetHomeTasks.Item>, pending: Map<String, Boolean>): List<WidgetHomeTasks.Item> =
        items.map { pending[it.id]?.let { d -> it.copy(done = d) } ?: it }

    fun rows(items: List<WidgetHomeTasks.Item>): List<WidgetAgenda.Row> = items.map { WidgetAgenda.Row.Task(it) }

    object Json {
        fun parse(json: String?): List<WidgetHomeTasks.Item> {
            if (json.isNullOrBlank()) return emptyList()
            return try {
                val arr = JSONArray(json)
                (0 until arr.length()).mapNotNull { i ->
                    val o = arr.optJSONObject(i) ?: return@mapNotNull null
                    WidgetHomeTasks.Item(o.optString("id", ""), o.optString("name", ""), o.optBoolean("done", false), WidgetHomeTasks.KIND_LIST)
                }
            } catch (e: Exception) {
                emptyList()
            }
        }

        fun toJson(items: List<WidgetHomeTasks.Item>): String {
            val arr = JSONArray()
            for (it in items) arr.put(JSONObject().put("id", it.id).put("name", it.name).put("done", it.done))
            return arr.toString()
        }
    }
}
