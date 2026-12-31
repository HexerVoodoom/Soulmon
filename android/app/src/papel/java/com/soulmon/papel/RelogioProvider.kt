package com.soulmon.papel

import android.content.ContentProvider
import android.content.ContentValues
import android.content.Context
import android.net.Uri
import com.soulmon.wallpaper.SoulmonWallpaperService

/** Roda antes de tudo no processo: põe no papel de parede o relógio de teste (hora adiantada pelo painel). */
class RelogioProvider : ContentProvider() {
    override fun onCreate(): Boolean {
        val prefs = prefs(context!!)
        SoulmonWallpaperService.clock = { System.currentTimeMillis() + prefs.getLong(OFFSET, 0L) }
        return true
    }

    override fun query(u: Uri, p: Array<String>?, s: String?, a: Array<String>?, o: String?) = null
    override fun getType(u: Uri) = null
    override fun insert(u: Uri, v: ContentValues?) = null
    override fun delete(u: Uri, s: String?, a: Array<String>?) = 0
    override fun update(u: Uri, v: ContentValues?, s: String?, a: Array<String>?) = 0

    companion object {
        const val OFFSET = "offset"
        fun prefs(c: Context) = c.getSharedPreferences("papel_teste", Context.MODE_PRIVATE)!!
    }
}
