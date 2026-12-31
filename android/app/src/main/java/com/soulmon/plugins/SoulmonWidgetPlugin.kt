package com.soulmon.plugins

import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import com.soulmon.wallpaper.WallpaperSetupActivity
import com.soulmon.wallpaper.WallpaperStore
import com.soulmon.widget.WidgetEventQueue
import com.soulmon.widget.WidgetFrameStore
import com.soulmon.widget.WidgetHomeTasks
import com.soulmon.widget.WidgetFramesSync
import com.soulmon.widget.WidgetFramesSyncWorker
import com.soulmon.widget.WidgetOwnSprite
import com.soulmon.widget.WidgetRenderer
import com.soulmon.widget.WidgetVpet
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin

@CapacitorPlugin(name = "SoulmonWidget")
class SoulmonWidgetPlugin : Plugin() {

    private companion object {
        val GROVE_STAGE_IDS = setOf("clareira", "ramagem", "copa", "mata", "bosque-antigo")
    }

    @PluginMethod
    fun updateWidgetData(call: PluginCall) {
        val ctx = context
        val prefs = ctx.getSharedPreferences(WidgetRenderer.PREFS_NAME, Context.MODE_PRIVATE)
        val editor = prefs.edit()

        call.getString("petName")?.let { editor.putString("pet_name", it) }
        call.getString("currentStage")?.let { editor.putString("current_stage", it) }
        call.getString("eggType")?.let { editor.putString("egg_type", it) }
        call.getString("branchType")?.let { editor.putString("branch_type", it) }

        // getInt returns null when key absent; fall back to data from call
        val completedTasks = call.data.optInt("completedTasks", -1)
        val totalTasks = call.data.optInt("totalTasks", -1)
        val hp = call.data.optInt("hp", -1)
        val healthPoints = call.data.optInt("healthPoints", -1)
        val maxHealthPoints = call.data.optInt("maxHealthPoints", -1)
        val energyPoints = call.data.optInt("energyPoints", -1)
        if (completedTasks >= 0) editor.putInt("completed_tasks", completedTasks)
        if (totalTasks >= 0) editor.putInt("total_tasks", totalTasks)
        if (hp >= 0) editor.putInt("hp", hp)
        if (healthPoints >= 0) editor.putInt("health_points", healthPoints)
        if (maxHealthPoints >= 0) editor.putInt("max_health_points", maxHealthPoints)
        if (energyPoints >= 0) editor.putInt("energy_points", energyPoints)
        editor.putBoolean("has_poop", call.data.optBoolean("hasPoop", false))

        /*
         * WP2.6 — O WIDGET PASSA A SABER DE HÁBITO.
         *
         * Ele recebia só tarefas do dia, HP e energia: o motor de constância
         * inteiro (a peça mais central do produto) era invisível na superfície
         * que a pessoa vê SEM abrir o app — e a pesquisa aponta o widget como
         * tão eficaz quanto push.
         *
         * ⚠️ As chaves do bridge são CONGELADAS: só se ACRESCENTA. Um widget
         * antigo instalado continua lendo as antigas, e renomear uma quebraria
         * a tela de quem não atualizou.
         *
         * `-1` = "não informado" e é diferente de zero: o renderer trata como
         * ausência de dado, não como "constância zero" — mostrar 0% para quem
         * ainda não tem histórico é a mesma mentira que a constância dotada
         * existe para evitar.
         */
        val habitTierMax = call.data.optInt("habitTierMax", -1)
        if (habitTierMax >= 0) editor.putInt("habit_tier_max", habitTierMax)
        /*
         * ⚠️ `constancy_pct`, `shields` e `bond_level` NÃO são mais gravados
         * (auditoria de 06/09/2026). Os dois últimos eram escritos e nunca
         * lidos pelo renderer; os dois primeiros são o que a spec do dossiê
         * vetou na tela inicial — percentual cru é linha vermelha, e escudo
         * exposto vira placar da proteção que só funciona sendo silenciosa.
         *
         * O que substitui é uma FAIXA (`habit_steady`), chave NOVA: as chaves
         * do bridge são congeladas, então só se acrescenta. Um widget velho
         * lendo `constancy_pct` ausente cai no -1, que ele já trata como
         * "não informado" — nada quebra na tela de quem não atualizou.
         */
        if (call.data.has("habitSteady")) {
            editor.putBoolean("habit_steady", call.data.optBoolean("habitSteady", false))
        } else {
            editor.remove("habit_steady")
        }
        editor.remove("constancy_pct")
        editor.remove("shields")
        editor.remove("bond_level")
        /*
         * 29/09/2026 (decisão do dono) — duas chaves NOVAS (só se acrescenta):
         *  · `pet_line`: "corvo" ou o id de um dos 5 iniciais (WidgetRenderer.STARTER_SPRITES; 20/10/2026, §138);
         *    qualquer outro valor (ou vazio) REMOVE a chave e o renderer cai no inicial por hash do estágio.
         *  · `grove_stage`: só um id de estágio do Bosque; qualquer outro REMOVE.
         * Allowlist aqui porque o SharedPreferences é lido pelo renderer sem mais filtro.
         */
        val petLine = call.getString("petLine") ?: ""
        if (petLine == "corvo" || WidgetRenderer.STARTER_SPRITES.containsKey(petLine)) editor.putString("pet_line", petLine) else editor.remove("pet_line")
        val groveStage = call.getString("groveStage") ?: ""
        if (groveStage in GROVE_STAGE_IDS) editor.putString("grove_stage", groveStage) else editor.remove("grove_stage")
        editor.putBoolean("needs_intervention", call.data.optBoolean("needsIntervention", false))

        /*
         * REGISTRO §221 — the resizable widget. New keys only; absent = removed, and the
         * renderer reads absence as "nothing to say" (see WidgetAdaptive.selectMessage).
         *  · `hungry_at`: the INSTANT the creature gets hungry, so an hourly refresh with
         *    the app closed still gets it right (hunger falls by timestamp).
         *  · `next_task`, `day_ends_at`: the name is only valid until that device midnight.
         */
        val hungryAt = call.data.optLong("hungryAtMs", -1L)
        if (hungryAt >= 0L) editor.putLong("hungry_at", hungryAt) else editor.remove("hungry_at")
        // V-Pet icons (food in 3 states, energy bolt): the instant food falls below "fair" and the energy cap. Absent = removed.
        val starvingAt = call.data.optLong("starvingAtMs", -1L)
        if (starvingAt >= 0L) editor.putLong("starving_at", starvingAt) else editor.remove("starving_at")
        val maxEnergy = call.data.optInt("maxEnergyPoints", -1)
        if (maxEnergy >= 0) editor.putInt("max_energy_points", maxEnergy) else editor.remove("max_energy_points")
        val nextTask = call.getString("nextTaskName")?.trim().orEmpty()
        if (nextTask.isNotEmpty()) editor.putString("next_task", nextTask) else editor.remove("next_task")
        val dayEndsAt = call.data.optLong("dayEndsAtMs", -1L)
        if (dayEndsAt >= 0L) editor.putLong("day_ends_at", dayEndsAt) else editor.remove("day_ends_at")

        /*
         * 04/11/2026 — V-Pet casing chosen by the player: an id with the SHAPE of an id (`WidgetVpet.isFrameIdShape`; the 20 base elements are bundled
         * in the APK, newer ones come from the web manifest); anything else REMOVES the key and the renderer draws the default casing.
         */
        // Beta12 (A1): a allowlist deixou de ser fechada. O id so precisa ter a FORMA de um id; quem decide a arte e o renderer
        // (cache baixado > drawable embutido > padrao), entao id desconhecido cai no casco padrao sem quebrar nada.
        val vpetFrame = call.getString("vpetFrame") ?: ""
        if (WidgetVpet.isFrameIdShape(vpetFrame)) editor.putString("vpet_frame", vpetFrame) else editor.remove("vpet_frame")

        // V-Pet: Z de sono (aceso = dormindo) e cenario equipado atras do pet. Chaves novas; ausente = acordado / sem fundo.
        editor.putBoolean("pet_sleeping", call.data.optBoolean("petSleeping", false))
        val vpetBg = call.getString("vpetBg") ?: ""
        if (WidgetVpet.bgDrawableName(vpetBg) != null) editor.putString("vpet_bg", vpetBg) else editor.remove("vpet_bg")

        // Widget grande da Home (18/11/2026): as tarefas de hoje (id, nome curto, feita). Chave NOVA, cortada e limpa aqui
        // (`WidgetHomeTasks.sanitize`); ausente ou vazia = remove (o widget mostra o estado sem lista).
        val tasks = WidgetHomeTasks.sanitize(WidgetHomeTasks.Json.parse(call.getString("tasksJson")))
        if (tasks.isNotEmpty()) editor.putString("tasks_json", WidgetHomeTasks.Json.toJson(tasks)) else editor.remove("tasks_json")
        // Aba Agenda (08/12/2026): os compromissos de hoje. Chave NOVA; ausente ou vazia = remove.
        val agenda = com.soulmon.widget.WidgetAgenda.sanitize(com.soulmon.widget.WidgetAgenda.Json.parse(call.getString("agendaJson")))
        if (agenda.isNotEmpty()) editor.putString("agenda_json", com.soulmon.widget.WidgetAgenda.Json.toJson(agenda)) else editor.remove("agenda_json")
        // Aba List (D-134): a lista de compras (id, nome, feito). Chave NOVA; ausente ou vazia = remove. Não é por dia.
        val lista = com.soulmon.widget.WidgetLista.sanitize(com.soulmon.widget.WidgetLista.Json.parse(call.getString("listaJson")))
        if (lista.isNotEmpty()) editor.putString("lista_json", com.soulmon.widget.WidgetLista.Json.toJson(lista)) else editor.remove("lista_json")
        // O "hoje" do jogador (playerDayIso), para o check do compromisso cair no mesmo dia que o app usa.
        val agendaDay = call.getString("agendaDay") ?: ""
        if (com.soulmon.widget.WidgetAgenda.isDay(agendaDay)) editor.putString("agenda_day", agendaDay) else editor.remove("agenda_day")

        // Falas pela personalidade (08/12/2026): chave NOVA, validada em WidgetVoice.sanitize; ausente ou inválida = remove.
        val voice = com.soulmon.widget.WidgetVoice.sanitize(call.getString("voiceJson"))
        if (voice != null) editor.putString("voice_json", voice) else editor.remove("voice_json")

        // A decoração equipada, para a casa do papel de parede vivo: chave NOVA, filtrada na leitura por WallpaperHome.equipped; ausente = remove.
        val decor = call.getString("decor")
        if (!decor.isNullOrEmpty()) editor.putString("decor", decor) else editor.remove("decor")

        editor.apply()

        // O sprite PRÓPRIO (gerado/equipado): baixa/guarda em segundo plano; vazio apaga e volta ao inicial.
        // A allowlist de host/esquema vive em WidgetOwnSprite.Policy.
        WidgetOwnSprite.sync(ctx, call.getString("petSpriteUrl"))
        // Fome com o app fechado: agenda um redesenho para o instante `hungry_at` (e garante o periodico de 15 min).
        val nowMs = System.currentTimeMillis()
        com.soulmon.widget.WidgetRefreshWorker.scheduleHunger(ctx, listOf(hungryAt, starvingAt).filter { it > nowMs }.minOrNull())
        com.soulmon.widget.WidgetRefreshWorker.schedule(ctx)
        android.util.Log.d("SoulmonWidget", "updateWidgetData stage=${call.getString("currentStage")} sprite=${!call.getString("petSpriteUrl").isNullOrBlank()} hungryAt=$hungryAt poop=${call.data.optBoolean("hasPoop", false)}")

        // Push update to all active widget instances (all variants)
        WidgetRenderer.updateAll(ctx)

        // Moldura escolhida que ainda nao esta em disco (arte nova publicada so pela web): baixa agora, em segundo plano;
        // enquanto isso o widget mostra a embutida/padrao e redesenha quando o arquivo chega.
        if (WidgetVpet.isFrameIdShape(vpetFrame) && WidgetFrameStore.Disk.cachedFrame(ctx, vpetFrame) == null &&
            WidgetVpet.frameDrawableName(vpetFrame) == null) {
            WidgetFramesSync.syncAsync(ctx, true)
        }

        call.resolve()
    }

    /**
     * Beta12 (A1): sincroniza o manifesto de molduras. Sem argumentos de proposito: a URL e constante nativa
     * (`WidgetFrameStore.Policy`), a web nao consegue mandar URL. No maximo 1 sincronizacao por hora (o Worker diario
     * ignora esse limite). Resolve de imediato; o download corre em segundo plano.
     */
    @PluginMethod
    fun syncWidgetFrames(call: PluginCall) {
        WidgetFramesSyncWorker.schedule(context)
        WidgetFramesSync.syncAsync(context, false)
        call.resolve()
    }

    /**
     * Widget grande da Home: devolve a fila de checks SEM apagar (o app aplica, grava e so entao chama `ackWidgetEvents`).
     * Nao existe em APK anterior: a web detecta pela rejeicao (`readWidgetEvents` devolve null).
     */
    @PluginMethod
    fun peekWidgetEvents(call: PluginCall) {
        val events = WidgetEventQueue.Store.read(context)
        call.resolve(JSObject().put("events", JSArray(WidgetEventQueue.Store.toJson(events))))
    }

    /** Apaga da fila os `eid` ja aplicados e redesenha os widgets (o check otimista vira o estado real). */
    @PluginMethod
    fun ackWidgetEvents(call: PluginCall) {
        val arr = call.getArray("eids") ?: JSArray()
        val eids = (0 until arr.length()).mapNotNull { arr.optString(it, null) }.filter { it.isNotEmpty() }
        WidgetEventQueue.Store.ack(context, eids)
        WidgetRenderer.updateAll(context)
        call.resolve()
    }

    /** O aparelho aceita papel de parede vivo? APK anterior não tem o método (rejeita) e a web esconde a linha. */
    @PluginMethod
    fun wallpaperInfo(call: PluginCall) {
        call.resolve(JSObject().put("supported", context.packageManager.hasSystemFeature(PackageManager.FEATURE_LIVE_WALLPAPER)))
    }

    /** Abre a tela nativa do papel de parede vivo (prévia do Android, altura). */
    @PluginMethod
    fun openWallpaperSetup(call: PluginCall) {
        activity.startActivity(Intent(context, WallpaperSetupActivity::class.java))
        call.resolve()
    }

    /** Os ids das voltas de exploração ainda não entregues ao servidor. Não apaga: a web só confirma depois da resposta. */
    @PluginMethod
    fun peekWallpaperReturns(call: PluginCall) {
        call.resolve(JSObject().put("ids", JSArray(WallpaperStore(context).returns())))
    }

    @PluginMethod
    fun ackWallpaperReturns(call: PluginCall) {
        val arr = call.getArray("ids") ?: JSArray()
        WallpaperStore(context).ackReturns((0 until arr.length()).mapNotNull { arr.opt(it) as? String })
        call.resolve()
    }
}
