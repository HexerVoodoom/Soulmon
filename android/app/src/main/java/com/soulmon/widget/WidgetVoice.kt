package com.soulmon.widget

import org.json.JSONArray
import org.json.JSONObject

/**
 * Falas do widget pela personalidade do Soulmon (dono, 08/12/2026). O app manda `voiceJson`
 * (`widgetVoiceJson` em SoulmonWidgetPlugin.ts): `{"pt": {"hungry": [...], ...}, "en": {...}}`.
 * Allowlist: só as 5 chaves e os 2 idiomas, só strings, teto de itens e de tamanho; `pending` precisa de
 * exatamente um `%s`. Qualquer coisa fora disso cai fora, e o renderer volta aos string-array do strings.xml.
 */
object WidgetVoice {
    val KEYS = setOf("hungry", "dirty", "done", "default", "pending")
    private val LANGS = setOf("pt", "en")
    private const val MAX_ITEMS = 12
    private const val MAX_LEN = 80

    /** JSON limpo para gravar, ou null (remove a chave). */
    fun sanitize(raw: String?): String? {
        if (raw.isNullOrBlank() || raw.length > 20_000) return null
        val src = try { JSONObject(raw) } catch (e: Exception) { return null }
        val out = JSONObject()
        for (lang in LANGS) {
            val obj = src.optJSONObject(lang) ?: continue
            val clean = JSONObject()
            for (key in KEYS) {
                val arr = obj.optJSONArray(key) ?: continue
                val items = JSONArray()
                for (i in 0 until minOf(arr.length(), MAX_ITEMS)) {
                    val s = arr.opt(i) as? String ?: continue
                    val t = s.trim()
                    if (t.isEmpty() || t.length > MAX_LEN) continue
                    if (key == "pending" && t.split("%s").size != 2) continue
                    if (key != "pending" && t.contains("%")) continue
                    items.put(t)
                }
                if (items.length() > 0) clean.put(key, items)
            }
            if (clean.length() > 0) out.put(lang, clean)
        }
        return if (out.length() > 0) out.toString() else null
    }

    /** As falas gravadas para o idioma e a situação, ou vazio. */
    fun lines(saved: String?, lang: String, key: String): List<String> {
        if (saved.isNullOrBlank()) return emptyList()
        val arr = try { JSONObject(saved).optJSONObject(lang)?.optJSONArray(key) } catch (e: Exception) { null } ?: return emptyList()
        return (0 until arr.length()).mapNotNull { arr.opt(it) as? String }
    }

    /** Troca o `%s` pelo nome da tarefa sem `String.format` (o texto vem de fora). */
    fun fill(line: String, task: String): String = line.replace("%s", task)
}
