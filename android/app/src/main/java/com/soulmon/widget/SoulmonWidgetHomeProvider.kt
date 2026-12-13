package com.soulmon.widget

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.os.Bundle
import java.time.LocalDate

/**
 * Widget grande da Home (decisão do dono, 18/11/2026): Soulmon + estado + tarefas e hábitos de hoje, na vertical.
 *
 * O check SÓ MARCA: grava `task_done`/`habit_done` na fila ([WidgetEventQueue]) e redesenha a linha riscada. Não dá comida, XP nem
 * Bits; quem paga é o app ao abrir (`src/utils/widgetEvents.ts`), pela regra do toque na Home. Sem login nem rede aqui.
 */
class SoulmonWidgetHomeProvider : AppWidgetProvider() {
    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        for (id in appWidgetIds) WidgetRenderer.renderHome(context, appWidgetManager, id)
    }

    override fun onAppWidgetOptionsChanged(context: Context, appWidgetManager: AppWidgetManager, appWidgetId: Int, newOptions: Bundle) {
        WidgetRenderer.renderHome(context, appWidgetManager, appWidgetId, newOptions)
    }

    override fun onEnabled(context: Context) {
        WidgetRefreshWorker.schedule(context)
    }

    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == ACTION_TAB) {
            val wid = intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID)
            if (wid == AppWidgetManager.INVALID_APPWIDGET_ID) return
            WidgetRenderer.setHomeTab(context, wid, intent.getStringExtra(EXTRA_TAB) ?: WidgetAgenda.TAB_TODO)
            WidgetRenderer.renderHome(context, AppWidgetManager.getInstance(context), wid)
            return
        }
        if (intent.action != ACTION_CHECK) {
            super.onReceive(context, intent)
            return
        }
        if (intent.getStringExtra(EXTRA_KIND) == WidgetAgenda.KIND_APPT) {
            // Compromisso de hoje (passado inclusive): marca OU desmarca, só no dia; não paga nada.
            val ref = intent.getStringExtra(EXTRA_TASK_ID) ?: return
            val item = WidgetRenderer.homeAgendaItems(context).firstOrNull { it.id == ref } ?: return
            val kind = if (item.done) WidgetEventQueue.KIND_APPT_UNDONE else WidgetEventQueue.KIND_APPT_DONE
            WidgetEventQueue.Store.addDone(context, kind, ref, WidgetRenderer.agendaDay(context), System.currentTimeMillis())
            WidgetRenderer.updateHome(context)
            return
        }
        if (intent.getStringExtra(EXTRA_KIND) == WidgetHomeTasks.KIND_LIST) {
            // Lista de compras: marca OU desmarca (risca/tira o risco); não paga nada e não depende do dia.
            val ref = intent.getStringExtra(EXTRA_TASK_ID) ?: return
            val item = WidgetRenderer.homeListItems(context).firstOrNull { it.id == ref } ?: return
            val kind = if (item.done) WidgetEventQueue.KIND_LIST_UNDONE else WidgetEventQueue.KIND_LIST_DONE
            WidgetEventQueue.Store.addDone(context, kind, ref, LocalDate.now().toString(), System.currentTimeMillis())
            WidgetRenderer.updateHome(context)
            return
        }
        // Só item que está na lista de HOJE, aberto e sem etapas: a fila nunca recebe id inventado nem lista de ontem.
        val id = intent.getStringExtra(EXTRA_TASK_ID)
        val kind = intent.getStringExtra(EXTRA_KIND) ?: WidgetHomeTasks.KIND_TASK
        val eventKind = WidgetEventQueue.eventKindFor(kind) ?: return
        if (id == null || WidgetRenderer.homeTaskItems(context).none { it.id == id && it.kind == kind && it.checkable }) return
        if (WidgetEventQueue.Store.addDone(context, eventKind, id, LocalDate.now().toString(), System.currentTimeMillis())) {
            android.util.Log.d("SoulmonWidget", "home check queued")
        }
        WidgetRenderer.updateHome(context)
    }

    companion object {
        const val ACTION_CHECK = "com.soulmon.widget.HOME_TASK_CHECK"
        const val ACTION_TAB = "com.soulmon.widget.HOME_TAB"
        const val EXTRA_TAB = "com.soulmon.widget.EXTRA_TAB"
        const val EXTRA_TASK_ID = "com.soulmon.widget.EXTRA_TASK_ID"
        /** `task`, `habit` ou `appt` (compromisso) ([WidgetHomeTasks.Item.kind]); ausente = `task` (fill-in de antes do adendo). */
        const val EXTRA_KIND = "com.soulmon.widget.EXTRA_KIND"
    }
}
