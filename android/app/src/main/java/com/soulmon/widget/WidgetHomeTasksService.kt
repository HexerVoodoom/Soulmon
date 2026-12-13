package com.soulmon.widget

import android.appwidget.AppWidgetManager
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.text.SpannableString
import android.text.Spanned
import android.text.style.StrikethroughSpan
import android.util.TypedValue
import android.widget.RemoteViews
import android.widget.RemoteViewsService
import com.soulmon.R

/**
 * A lista do widget grande da Home. `RemoteViewsService` funciona do minSdk (26) até hoje: um caminho só, sem o
 * checkbox nativo da API 31+. Cada linha: o check (fill-in com o id da tarefa → [SoulmonWidgetHomeProvider]) e o nome.
 * Feita (no app ou com check pendente na fila) = riscada, e sem clique.
 */
class WidgetHomeTasksService : RemoteViewsService() {
    override fun onGetViewFactory(intent: Intent): RemoteViewsFactory =
        Factory(applicationContext, intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID))

    private class Factory(private val context: Context, private val widgetId: Int) : RemoteViewsFactory {
        private var rows: List<WidgetAgenda.Row> = emptyList()
        private var spec = WidgetHomeLayout.textSpec(0)

        override fun onCreate() {}

        override fun onDataSetChanged() {
            val tab = if (widgetId == AppWidgetManager.INVALID_APPWIDGET_ID) WidgetAgenda.TAB_TODO else WidgetRenderer.homeTab(context, widgetId)
            rows = WidgetRenderer.homeRows(context, tab)
            val width = if (widgetId == AppWidgetManager.INVALID_APPWIDGET_ID) 0
            else AppWidgetManager.getInstance(context).getAppWidgetOptions(widgetId).getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH)
            spec = WidgetHomeLayout.textSpec(width)
        }

        override fun onDestroy() {}

        override fun getCount(): Int = rows.size

        override fun getViewAt(position: Int): RemoteViews = when (val row = rows.getOrNull(position)) {
            is WidgetAgenda.Row.Header -> RemoteViews(context.packageName, R.layout.widget_home_section).apply {
                setTextViewText(R.id.widget_home_section, context.getString(row.label))
            }
            is WidgetAgenda.Row.Task -> taskView(row.item)
            is WidgetAgenda.Row.Appt -> apptView(row.item, row.past)
            null -> RemoteViews(context.packageName, R.layout.widget_home_task_item)
        }

        private fun struck(name: String, done: Boolean): CharSequence = if (done) {
            SpannableString(name).apply { setSpan(StrikethroughSpan(), 0, length, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE) }
        } else name

        private fun taskView(item: WidgetHomeTasks.Item): RemoteViews {
            val views = RemoteViews(context.packageName, R.layout.widget_home_task_item)
            // D-133: o layout é reaproveitado entre as abas; sem isto o horário de um compromisso da Agenda vaza para a linha do To Do.
            views.setViewVisibility(R.id.widget_home_time, android.view.View.GONE)
            views.setTextViewText(R.id.widget_home_task_name, struck(item.name, item.done))
            views.setTextViewTextSize(R.id.widget_home_task_name, TypedValue.COMPLEX_UNIT_SP, spec.taskSp)
            views.setTextColor(R.id.widget_home_task_name, if (item.done) DONE_TEXT else OPEN_TEXT)
            views.setImageViewResource(R.id.widget_home_check, if (item.done) R.drawable.widget_home_check_on else R.drawable.widget_home_check_off)
            val lista = item.kind == WidgetHomeTasks.KIND_LIST
            views.setContentDescription(
                R.id.widget_home_check_hit,
                if (lista) context.getString(if (item.done) R.string.widget_home_list_unmark else R.string.widget_home_list_mark, item.name) else
                context.getString(
                    when {
                        item.done -> R.string.widget_home_check_done
                        item.lock && item.steps.isNotEmpty() -> R.string.widget_home_check_progress
                        item.lock -> R.string.widget_home_check_steps
                        else -> R.string.widget_home_check_mark
                    },
                    item.name, item.steps,
                ),
            )
            // Hábito com etapas: na Home ele fecha pelas etapas, então aqui a caixa mostra o progresso ("1/3") e não tem clique.
            val progress = item.lock && !item.done && item.steps.isNotEmpty()
            views.setViewVisibility(R.id.widget_home_check_steps, if (progress) android.view.View.VISIBLE else android.view.View.GONE)
            views.setTextViewText(R.id.widget_home_check_steps, item.steps)
            views.setInt(R.id.widget_home_check, "setImageAlpha", if (item.lock && !progress) 90 else 255)
            if (item.checkable || lista) {
                views.setOnClickFillInIntent(
                    R.id.widget_home_check_hit,
                    Intent().putExtra(SoulmonWidgetHomeProvider.EXTRA_TASK_ID, item.id).putExtra(SoulmonWidgetHomeProvider.EXTRA_KIND, item.kind),
                )
            }
            return views
        }

        /** Compromisso: horário + nome; passado com cores apagadas próprias (contraste >= 4.5:1, não opacidade). Marca e desmarca. */
        private fun apptView(item: WidgetAgenda.Item, past: Boolean): RemoteViews {
            val views = RemoteViews(context.packageName, R.layout.widget_home_task_item)
            val time = WidgetAgenda.hhmm(item.start)
            views.setViewVisibility(R.id.widget_home_time, android.view.View.VISIBLE)
            views.setTextViewText(R.id.widget_home_time, time)
            views.setTextColor(R.id.widget_home_time, if (past) PAST_TIME else TIME_TEXT)
            views.setTextViewText(R.id.widget_home_task_name, struck(item.name, item.done))
            views.setTextViewTextSize(R.id.widget_home_task_name, TypedValue.COMPLEX_UNIT_SP, spec.taskSp)
            views.setTextColor(R.id.widget_home_task_name, when {
                item.done && past -> PAST_DONE
                item.done -> DONE_TEXT
                past -> PAST_TEXT
                else -> OPEN_TEXT
            })
            views.setImageViewResource(R.id.widget_home_check, if (item.done) R.drawable.widget_home_check_on else R.drawable.widget_home_check_off)
            views.setContentDescription(
                R.id.widget_home_check_hit,
                context.getString(if (item.done) R.string.widget_home_appt_unmark else R.string.widget_home_appt_mark, item.name, time),
            )
            views.setOnClickFillInIntent(
                R.id.widget_home_check_hit,
                Intent().putExtra(SoulmonWidgetHomeProvider.EXTRA_TASK_ID, item.id).putExtra(SoulmonWidgetHomeProvider.EXTRA_KIND, WidgetAgenda.KIND_APPT),
            )
            return views
        }

        override fun getLoadingView(): RemoteViews? = null
        override fun getViewTypeCount(): Int = 2
        override fun getItemId(position: Int): Long = when (val row = rows.getOrNull(position)) {
            is WidgetAgenda.Row.Header -> ("h:" + row.label).hashCode().toLong()
            is WidgetAgenda.Row.Task -> row.item.key.hashCode().toLong()
            is WidgetAgenda.Row.Appt -> ("appt:" + row.item.id).hashCode().toLong()
            null -> position.toLong()
        }
        override fun hasStableIds(): Boolean = true
    }

    private companion object {
        val OPEN_TEXT = Color.parseColor("#F2E3C6")
        val DONE_TEXT = Color.parseColor("#7FA7A3")
        val TIME_TEXT = Color.parseColor("#BFD9D6")
        val PAST_TEXT = Color.parseColor("#93ABA8")
        val PAST_TIME = Color.parseColor("#869F9C")
        val PAST_DONE = Color.parseColor("#768F8C")
    }
}
