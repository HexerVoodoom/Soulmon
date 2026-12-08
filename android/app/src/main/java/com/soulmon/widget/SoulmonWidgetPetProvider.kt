package com.soulmon.widget

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.os.Bundle
import com.soulmon.R

// Pet only (D-99): just the sprite, 1x1 up to the whole screen; tap opens the game.
class SoulmonWidgetPetProvider : AppWidgetProvider() {
    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        for (id in appWidgetIds) WidgetRenderer.renderPet(context, appWidgetManager, id, R.layout.widget_soulmon_pet)
    }

    // Resize: the idle bob follows the new height.
    override fun onAppWidgetOptionsChanged(context: Context, appWidgetManager: AppWidgetManager, appWidgetId: Int, newOptions: Bundle) {
        WidgetRenderer.renderPet(context, appWidgetManager, appWidgetId, R.layout.widget_soulmon_pet, newOptions)
    }

    override fun onEnabled(context: Context) {
        WidgetRefreshWorker.schedule(context)
    }
}
