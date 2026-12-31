package com.soulmon.wallpaper

import android.content.Context
import android.content.SharedPreferences
import org.json.JSONArray
import org.json.JSONException
import java.util.UUID

/** O que é só do papel de parede. O estado do Soulmon vem das prefs dos widgets (`WidgetRenderer.PREFS_NAME`). */
class WallpaperStore(context: Context) {
    val prefs: SharedPreferences = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    var ground: Float
        get() = WallpaperScene.ground(prefs.getFloat("ground", WallpaperScene.GROUND_DEFAULT))
        set(v) = prefs.edit().putFloat("ground", WallpaperScene.ground(v)).apply()

    /** Quantas tarefas concluídas o papel de parede já viu; `null` = nunca olhou. */
    var seenDone: Int?
        get() = if (prefs.contains("seen_done")) prefs.getInt("seen_done", 0) else null
        set(v) = prefs.edit().apply { if (v == null) remove("seen_done") else putInt("seen_done", v) }.apply()

    /** A viagem em andamento, ou `null` = em casa. */
    val trip: Expedition.Trip?
        get() = prefs.getString("trip_id", null)?.let { Expedition.Trip(it, prefs.getLong("trip_at", 0L)) }

    fun sendOut(now: Long) {
        if (trip != null) return
        prefs.edit().putString("trip_id", UUID.randomUUID().toString()).putLong("trip_at", now).apply()
    }

    /** Chamado de volta antes da hora: volta sem achado e sem recibo. */
    fun callBack() = prefs.edit().remove("trip_id").remove("trip_at").apply()

    /** A viagem que segue em [now]. A que já acabou vira achado aqui, seja o papel de parede ou a tela de ajustes quem olhou primeiro. */
    fun settle(now: Long, finds: List<WallpaperArt.Find>): Expedition.Trip? {
        val t = trip ?: return null
        when {
            Expedition.isLost(t, now) -> callBack()
            Expedition.isBack(t, now) -> finish(t, finds[Expedition.findIndex(t, finds.map { it.rarity })].id)
            else -> return t
        }
        return null
    }

    /** Guarda o achado e o recibo que o app troca por Bits no servidor. O aparelho nunca credita nada. */
    private fun finish(trip: Expedition.Trip, find: String) = synchronized(LOCK) {
        prefs.edit().remove("trip_id").remove("trip_at")
            .putString("find_new", find).putString("find_last", find)
            .putStringSet("finds", finds + find)
            .putString("returns", JSONArray((returns() + trip.id).takeLast(MAX_RETURNS)).toString())
            .apply()
    }

    /** Achado ainda não olhado: ele o segura até a pessoa tocar. */
    var newFind: String?
        get() = prefs.getString("find_new", null)
        set(v) = prefs.edit().putString("find_new", v).apply()

    val lastFind: String? get() = prefs.getString("find_last", null)
    val finds: Set<String> get() = prefs.getStringSet("finds", null).orEmpty()

    /** Os ids das voltas que o app ainda não entregou ao servidor. */
    fun returns(): List<String> {
        val a = try { JSONArray(prefs.getString("returns", "[]")) } catch (e: JSONException) { return emptyList() }
        return (0 until a.length()).mapNotNull { a.opt(it) as? String }
    }

    fun ackReturns(ids: Collection<String>) = synchronized(LOCK) {
        prefs.edit().putString("returns", JSONArray(returns() - ids.toSet()).toString()).apply()
    }

    companion object {
        /** `returns` é ler-e-gravar, pelo papel de parede e pelo plugin. */
        private val LOCK = Any()
        private const val MAX_RETURNS = 20
        const val PREFS_NAME = "soulmon_wallpaper"
    }
}
