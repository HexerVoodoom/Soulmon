package com.soulmon.wallpaper

import android.content.Context
import android.content.SharedPreferences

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

    companion object {
        const val PREFS_NAME = "soulmon_wallpaper"
    }
}
