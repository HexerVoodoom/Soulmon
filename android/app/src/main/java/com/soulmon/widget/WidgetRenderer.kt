package com.soulmon.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.PorterDuff
import android.graphics.PorterDuffColorFilter
import android.graphics.Rect
import android.graphics.Typeface
import android.text.Layout
import android.text.StaticLayout
import android.text.TextPaint
import android.text.TextUtils
import android.os.Build
import android.os.Bundle
import android.util.SizeF
import android.util.TypedValue
import android.view.View
import android.widget.RemoteViews
import com.soulmon.R

// Shared rendering for all Soulmon widget variants (horizontal, vertical, pet-only).
object WidgetRenderer {
    const val PREFS_NAME = "DigiWidgetPrefs"

    // Widgets A (horizontal, 180×90) e B (vertical, 110²) — canvas Fora do app (DECISÕES §30).
    // Compartilham `widget_pet_name` e `widget_stage`; só o A tem `widget_tasks` e
    // `widget_message` (no B a frase SAIU e o contador vive na linha do estágio — remover
    // camada em vez de comprimir, exceção (b) do §30).
    fun renderFull(context: Context, mgr: AppWidgetManager, appWidgetId: Int, layoutId: Int) {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val petName = prefs.getString("pet_name", "Soulmon") ?: "Soulmon"
        val currentStage = prefs.getString("current_stage", "rookie") ?: "rookie"
        val completedTasks = prefs.getInt("completed_tasks", 0)
        val totalTasks = prefs.getInt("total_tasks", 0)
        val eggType = prefs.getString("egg_type", "") ?: ""
        val branchType = prefs.getString("branch_type", "data") ?: "data"
        val vertical = layoutId == R.layout.widget_soulmon_vertical

        val views = RemoteViews(context.packageName, layoutId)
        setSprite(context, views, resolveSprite(context, currentStage, eggType, branchType), if (vertical) 48 else 64)
        views.setTextViewText(R.id.widget_pet_name, petName)
        // O contador só existe com ≥1 feita (13.16): nunca "0/5", nunca um traço no zero.
        val counter = taskCounter(completedTasks, totalTasks)
        if (vertical) {
            views.setTextViewText(
                R.id.widget_stage,
                if (counter != null) "${stageLabel(context, currentStage)} · $counter" else stageLabel(context, currentStage),
            )
        } else {
            views.setTextViewText(R.id.widget_stage, stageLabel(context, currentStage))
            if (counter != null) {
                views.setViewVisibility(R.id.widget_tasks, View.VISIBLE)
                views.setTextViewText(R.id.widget_tasks, counter)
                views.setInt(R.id.widget_message, "setMaxLines", 1)
            } else {
                // A linha some e devolve o espaço à frase (duas linhas).
                views.setViewVisibility(R.id.widget_tasks, View.GONE)
                views.setInt(R.id.widget_message, "setMaxLines", 2)
            }
            // O Bosque: uma linha discreta, só o nome do estágio; GONE sem roda.
            val grove = groveStageLabel(context, prefs.getString("grove_stage", null))
            if (grove != null) {
                views.setViewVisibility(R.id.widget_grove, View.VISIBLE)
                views.setTextViewText(R.id.widget_grove, grove)
                views.setInt(R.id.widget_message, "setMaxLines", 1)
            } else {
                views.setViewVisibility(R.id.widget_grove, View.GONE)
            }
            views.setTextViewText(
                R.id.widget_message,
                adaptiveLine(context),
            )
        }
        attachClick(context, views)
        mgr.updateAppWidget(appWidgetId, views)
    }

    /**
     * "3/5" com ≥1 feita; `null` (= a linha SOME) com zero feitas ou zero tarefas.
     * 13.16: o widget nunca mostra "0/N" — zero feitas é o placar de quem ainda não
     * começou, e placar na tela inicial é cobrança. O guard
     * `widgetSemCobranca.contract.test.ts` lê este fonte.
     */
    private fun taskCounter(completed: Int, total: Int): String? =
        if (total > 0 && completed > 0) "$completed/$total" else null

    /**
     * Pet-only widget (D-99): just the sprite (+ needs-cleaning indicator), from 1x1 to the whole screen.
     * The ImageViews fill the widget (fitEnd), so the creature grows with it; the bitmap stays at 256 px
     * (the art is 384) to keep the RemoteViews small. Idle = the 2-frame flipper, the 2nd frame sunk
     * by 1/24 of the widget height so the breathing is visible at any size.
     */
    fun renderPet(
        context: Context,
        mgr: AppWidgetManager,
        appWidgetId: Int,
        layoutId: Int,
        options: Bundle = mgr.getAppWidgetOptions(appWidgetId),
    ) {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val currentStage = prefs.getString("current_stage", "rookie") ?: "rookie"
        val eggType = prefs.getString("egg_type", "") ?: ""
        val branchType = prefs.getString("branch_type", "data") ?: "data"
        val hasPoop = prefs.getBoolean("has_poop", false)

        val views = RemoteViews(context.packageName, layoutId)
        setSprite(context, views, resolveSprite(context, currentStage, eggType, branchType), 96, 256)
        val hDp = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT).takeIf { it > 0 } ?: 40
        val bobPx = (maxOf(2, hDp / 24) * context.resources.displayMetrics.density).toInt()
        views.setViewPadding(R.id.widget_sprite_2, 0, bobPx, 0, 0)
        views.setViewVisibility(R.id.widget_poop, if (hasPoop) View.VISIBLE else View.GONE)
        attachClick(context, views)
        mgr.updateAppWidget(appWidgetId, views)
    }

    /**
     * A criatura nos dois quadros do ViewFlipper, como BITMAP no tamanho exato em dp
     * (decisão (a) do §30: `setImageViewBitmap`, uma cara só por estágio).
     *
     * Por que bitmap e não `setImageViewResource`: os `sprite_*.png` eram 384² e ficavam
     * em `drawable/` (= mdpi), então um xxxhdpi pré-escalava para 1056² antes de o
     * ImageView reduzir para 64dp — duas reamostragens e ~4 MB por quadro. Agora vivem
     * em `drawable-nodpi/`, são decodificados crus (`inScaled = false`) e reduzidos UMA
     * vez, para `sizeDp × density` px com filtro bilinear (a arte é ilustração, não pixel
     * art de 32 — X2 do canvas). Um bitmap de 64dp a xxxhdpi tem 256² × 4 B = 256 KB,
     * folgado no teto do RemoteViews. Se a decodificação falhar (memória), cai no
     * recurso — o widget nunca fica sem criatura.
     */
    private fun setSprite(context: Context, views: RemoteViews, spriteId: Int, sizeDp: Int, maxPx: Int = Int.MAX_VALUE) {
        val bmp = spriteBitmap(context, spriteId, sizeDp, maxPx)
        if (bmp != null) {
            views.setImageViewBitmap(R.id.widget_sprite, bmp)
            views.setImageViewBitmap(R.id.widget_sprite_2, bmp)
        } else {
            views.setImageViewResource(R.id.widget_sprite, spriteId)
            views.setImageViewResource(R.id.widget_sprite_2, spriteId)
        }
    }

    /** O Soulmon que os widgets mostram agora (próprio, corvo ou inicial), para o papel de parede vivo. */
    fun petBitmap(context: Context, maxPx: Int): Bitmap? {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val id = resolveSprite(context, prefs.getString("current_stage", "") ?: "", prefs.getString("egg_type", "") ?: "", prefs.getString("branch_type", "") ?: "")
        return WidgetOwnSprite.load(context, maxPx)
            ?: BitmapFactory.decodeResource(context.resources, id, BitmapFactory.Options().apply { inScaled = false })
    }

    private fun spriteBitmap(context: Context, spriteId: Int, sizeDp: Int, maxPx: Int = Int.MAX_VALUE): Bitmap? {
        val px = (sizeDp * context.resources.displayMetrics.density).toInt().coerceIn(1, maxPx)
        // O sprite PRÓPRIO do jogador (gerado/equipado) vence o inicial de reserva.
        WidgetOwnSprite.load(context, px)?.let { return it }
        return try {
            val opts = BitmapFactory.Options().apply { inScaled = false }
            val raw = BitmapFactory.decodeResource(context.resources, spriteId, opts) ?: return null
            if (raw.width == px && raw.height == px) raw
            else Bitmap.createScaledBitmap(raw, px, px, true).also { if (it !== raw) raw.recycle() }
        } catch (e: OutOfMemoryError) {
            null
        }
    }

    private val CHAT_PHRASE_SLOTS = intArrayOf(
        R.id.widget_phrase_1, R.id.widget_phrase_2, R.id.widget_phrase_3,
        R.id.widget_phrase_4, R.id.widget_phrase_5
    )

    // Widget D (chat, 180×40): criatura a 32 + nome + frases girando.
    fun renderChat(context: Context, mgr: AppWidgetManager, appWidgetId: Int, layoutId: Int) {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val petName = prefs.getString("pet_name", "Soulmon") ?: "Soulmon"
        val currentStage = prefs.getString("current_stage", "rookie") ?: "rookie"
        val eggType = prefs.getString("egg_type", "") ?: ""
        val branchType = prefs.getString("branch_type", "data") ?: "data"

        val views = RemoteViews(context.packageName, layoutId)
        setSprite(context, views, resolveSprite(context, currentStage, eggType, branchType), 32)
        views.setTextViewText(R.id.widget_pet_name, petName)
        // Sem linha de contador no D (180×40 cabe duas linhas, não três — F1/V6, §30 (b)).

        // Same voice as the new widgets (owner, 08/12/2026): the situational line, then the support line.
        val phrases = listOf(adaptiveLine(context), say(context, R.array.widget_say_fine))
        for (i in CHAT_PHRASE_SLOTS.indices) {
            views.setTextViewText(CHAT_PHRASE_SLOTS[i], phrases[i % phrases.size])
        }

        attachClick(context, views)
        mgr.updateAppWidget(appWidgetId, views)
    }

    private val SCREEN_HEART_IDS = intArrayOf(
        R.id.widget_heart_1, R.id.widget_heart_2, R.id.widget_heart_3,
        R.id.widget_heart_4, R.id.widget_heart_5
    )
    // index 0 = bottom segment (bar fills from the bottom up)
    private val SCREEN_ENERGY_IDS = intArrayOf(
        R.id.widget_energy_1, R.id.widget_energy_2, R.id.widget_energy_3,
        R.id.widget_energy_4, R.id.widget_energy_5
    )

    // Widget E (tela, 180×110): corações `favorite` + criatura a 64 + energia — sem texto.
    fun renderScreen(context: Context, mgr: AppWidgetManager, appWidgetId: Int, layoutId: Int) {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val currentStage = prefs.getString("current_stage", "rookie") ?: "rookie"
        val eggType = prefs.getString("egg_type", "") ?: ""
        val branchType = prefs.getString("branch_type", "data") ?: "data"
        val maxH = prefs.getInt("max_health_points", 2).coerceIn(1, SCREEN_HEART_IDS.size)
        val health = prefs.getInt("health_points", maxH).coerceIn(0, maxH)
        val energy = prefs.getInt("energy_points", 0).coerceIn(0, maxH)

        val views = RemoteViews(context.packageName, layoutId)
        setSprite(context, views, resolveSprite(context, currentStage, eggType, branchType), 64)

        // Corações: cheio em `viewport-ink`, vazio em CONTORNO (nunca vermelho — D-F4);
        // os slots além de maxHealth somem.
        for (i in SCREEN_HEART_IDS.indices) {
            if (i < maxH) {
                views.setViewVisibility(SCREEN_HEART_IDS[i], View.VISIBLE)
                views.setImageViewResource(
                    SCREEN_HEART_IDS[i],
                    if (i < health) R.drawable.heart_full else R.drawable.heart_empty
                )
            } else {
                views.setViewVisibility(SCREEN_HEART_IDS[i], View.GONE)
            }
        }

        // Energy bar: one segment per max-health unit (like the hearts), filled from
        // the bottom by energyPoints. Hide segments beyond maxHealth.
        for (i in SCREEN_ENERGY_IDS.indices) {
            if (i < maxH) {
                views.setViewVisibility(SCREEN_ENERGY_IDS[i], View.VISIBLE)
                views.setImageViewResource(
                    SCREEN_ENERGY_IDS[i],
                    if (i < energy) R.drawable.bar_on else R.drawable.bar_off
                )
            } else {
                views.setViewVisibility(SCREEN_ENERGY_IDS[i], View.GONE)
            }
        }

        attachClick(context, views)
        mgr.updateAppWidget(appWidgetId, views)
    }

    /**
     * The resizable widget (REGISTRO §221). API 31+ hands the system one RemoteViews per
     * size and it swaps them without waking the app; below that, the size reported in the
     * options picks one layout (portrait reading: minWidth x maxHeight).
     *
     * One sprite bitmap, shared by every layout, capped at the 256px of the source art, so
     * the size map carries the same Bitmap object in each RemoteViews instead of a bigger
     * one per layout: this payload crosses binder.
     */
    fun renderAdaptive(
        context: Context,
        mgr: AppWidgetManager,
        appWidgetId: Int,
        options: Bundle = mgr.getAppWidgetOptions(appWidgetId),
    ) {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val spriteId = resolveSprite(
            context,
            prefs.getString("current_stage", "rookie") ?: "rookie",
            prefs.getString("egg_type", "") ?: "",
            prefs.getString("branch_type", "data") ?: "data",
        )
        val sprite = spriteBitmap(context, spriteId, 96, 256)
        val petName = prefs.getString("pet_name", "Soulmon") ?: "Soulmon"
        val line = adaptiveLine(context)
        fun build(shape: WidgetAdaptive.Shape) = adaptiveViews(context, shape, sprite, spriteId, petName, line)

        val views = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            RemoteViews(WidgetAdaptive.SIZE_KEYS.associate { SizeF(it.widthDp, it.heightDp) to build(it.shape) })
        } else {
            build(
                WidgetAdaptive.chooseShape(
                    options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH),
                    options.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT),
                ),
            )
        }
        mgr.updateAppWidget(appWidgetId, views)
    }

    private fun adaptiveViews(
        context: Context,
        shape: WidgetAdaptive.Shape,
        sprite: Bitmap?,
        spriteId: Int,
        petName: String,
        line: String,
    ): RemoteViews {
        val layoutId = when (shape) {
            WidgetAdaptive.Shape.SQUARE -> R.layout.widget_soulmon_adaptive_square
            WidgetAdaptive.Shape.HORIZONTAL -> R.layout.widget_soulmon_adaptive_horizontal
            WidgetAdaptive.Shape.VERTICAL -> R.layout.widget_soulmon_adaptive_vertical
        }
        val views = RemoteViews(context.packageName, layoutId)
        if (sprite != null) {
            views.setImageViewBitmap(R.id.widget_sprite, sprite)
            views.setImageViewBitmap(R.id.widget_sprite_2, sprite)
        } else {
            views.setImageViewResource(R.id.widget_sprite, spriteId)
            views.setImageViewResource(R.id.widget_sprite_2, spriteId)
        }
        // The square has no text views: only the creature, by the owner's request.
        if (shape != WidgetAdaptive.Shape.SQUARE) {
            views.setTextViewText(R.id.widget_pet_name, petName)
            views.setTextViewText(R.id.widget_message, line)
        }
        attachClick(context, views)
        return views
    }

    /** One line from the game's own pool for this situation (owner, 08/12/2026: widget and game speak alike). */
    private fun say(context: Context, arrayId: Int): String {
        // Personalidade (dono, 08/12/2026): as listas que o app mandou (`voice_json`); sem elas, o padrão do strings.xml.
        val key = when (arrayId) {
            R.array.widget_say_hungry -> "hungry"
            R.array.widget_say_dirty -> "dirty"
            R.array.widget_say_task -> "done"
            R.array.widget_say_pending -> "pending"
            else -> "default"
        }
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val lang = if (java.util.Locale.getDefault().language == "pt") "pt" else "en"
        val own = WidgetVoice.lines(prefs.getString("voice_json", null), lang, key)
        return if (own.isNotEmpty()) own.random() else context.resources.getStringArray(arrayId).random()
    }

    private fun adaptiveLine(context: Context): String {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val task = prefs.getString("next_task", null)
        return when (
            WidgetAdaptive.selectMessage(
                now = System.currentTimeMillis(),
                hungryAt = if (prefs.contains("hungry_at")) prefs.getLong("hungry_at", 0L) else null,
                hasPoop = prefs.getBoolean("has_poop", false),
                nextTask = task,
                dayEndsAt = if (prefs.contains("day_ends_at")) prefs.getLong("day_ends_at", 0L) else null,
                completed = prefs.getInt("completed_tasks", 0),
                total = prefs.getInt("total_tasks", 0),
            )
        ) {
            WidgetAdaptive.Message.HUNGRY -> say(context, R.array.widget_say_hungry)
            WidgetAdaptive.Message.POOP -> say(context, R.array.widget_say_dirty)
            WidgetAdaptive.Message.TASK -> WidgetVoice.fill(say(context, R.array.widget_say_pending), task.orEmpty())
            WidgetAdaptive.Message.DAY_CLOSED -> say(context, R.array.widget_say_task)
            WidgetAdaptive.Message.SUPPORT -> say(context, R.array.widget_say_fine)
        }
    }

    /**
     * Widget "Soulmon" (transparent): no background at all, the creature straight on the wallpaper.
     * Text is white with a tight black shadow; only the speech line sits in a low-opacity rounded box.
     */
    fun renderClear(
        context: Context,
        mgr: AppWidgetManager,
        appWidgetId: Int,
        options: Bundle = mgr.getAppWidgetOptions(appWidgetId),
    ) {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val spriteId = resolveSprite(
            context,
            prefs.getString("current_stage", "rookie") ?: "rookie",
            prefs.getString("egg_type", "") ?: "",
            prefs.getString("branch_type", "data") ?: "data",
        )
        val sprite = spriteBitmap(context, spriteId, 96, 256)
        val petName = prefs.getString("pet_name", "Soulmon") ?: "Soulmon"
        val counter = taskCounter(prefs.getInt("completed_tasks", 0), prefs.getInt("total_tasks", 0))
        val line = adaptiveLine(context)

        fun build(shape: WidgetAdaptive.ClearShape): RemoteViews {
            val views = RemoteViews(
                context.packageName,
                when (shape) {
                    WidgetAdaptive.ClearShape.COMPACT -> R.layout.widget_soulmon_clear_compact
                    WidgetAdaptive.ClearShape.VERTICAL -> R.layout.widget_soulmon_clear_vertical
                    WidgetAdaptive.ClearShape.FULL -> R.layout.widget_soulmon_clear
                },
            )
            if (sprite != null) {
                views.setImageViewBitmap(R.id.widget_sprite, sprite)
                views.setImageViewBitmap(R.id.widget_sprite_2, sprite)
            } else {
                views.setImageViewResource(R.id.widget_sprite, spriteId)
                views.setImageViewResource(R.id.widget_sprite_2, spriteId)
            }
            if (shape == WidgetAdaptive.ClearShape.COMPACT) {
                // 1x1: só a criatura. O nome vai como descrição para o leitor de tela.
                views.setContentDescription(R.id.widget_root, petName)
            } else {
                // FULL (horizontal, fala à direita) e VERTICAL (1 célula de largura, fala ABAIXO do Soulmon) têm o mesmo conteúdo.
                views.setTextViewText(
                    R.id.widget_pet_name,
                    if (counter != null) context.getString(R.string.widget_name_count, petName, counter) else petName,
                )
                views.setTextViewText(R.id.widget_message, line)
            }
            attachClick(context, views)
            return views
        }

        val views = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            RemoteViews(WidgetAdaptive.CLEAR_KEYS.associate { SizeF(it.widthDp, it.heightDp) to build(it.shape) })
        } else {
            build(
                WidgetAdaptive.chooseClearShape(
                    options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH),
                    options.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT),
                ),
            )
        }
        mgr.updateAppWidget(appWidgetId, views)
    }

    /**
     * Widget "Soulmon V-Pet": everything is drawn into ONE 576x384 bitmap (the casing's size),
     * because RemoteViews cannot pin content to a percentage of an aspect-fit image. The LCD,
     * scanlines, creature, speech text and status icons go under the casing (real alpha), and
     * every box comes from `WidgetVpet`, inside the opening, so nothing can overflow the screen.
     */
    fun renderVpet(context: Context, mgr: AppWidgetManager, appWidgetId: Int) =
        renderVpetLike(context, mgr, appWidgetId, WidgetVpet.CAGE, R.layout.widget_soulmon_vpet)

    /**
     * Widget "Companheiro" (beta12, A3): o MESMO conteudo do Cage (cenario, fala, icones, moldura) com a criatura GRANDE.
     * A geometria e [WidgetVpet.COMPANION] (bitmap quadrado); o ImageView escala (fitCenter) para 2x2, 3x3 ou o que o
     * jogador colocar, entao o layout se adapta sozinho.
     */
    fun renderCompanion(context: Context, mgr: AppWidgetManager, appWidgetId: Int) =
        renderVpetLike(context, mgr, appWidgetId, WidgetVpet.COMPANION, R.layout.widget_soulmon_companion)

    private fun renderVpetLike(context: Context, mgr: AppWidgetManager, appWidgetId: Int, geo: WidgetVpet.Layout, layoutId: Int) {
        val frames = vpetBitmaps(context, geo)
        val casing = vpetCasing(context, prefsOf(context).getString("vpet_frame", "")).res
        val options = mgr.getAppWidgetOptions(appWidgetId)
        fun build(size: SizeF?): RemoteViews {
            val views = RemoteViews(context.packageName, layoutId)
            setVpet(views, frames, casing)
            setClock(context, views, size?.let { WidgetVpet.clock(geo, it.width, it.height, true) })
            attachClick(context, views)
            return views
        }
        val sizes = widgetSizes(options)
        val views = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && sizes.size > 1) {
            RemoteViews(sizes.associateWith { build(it) })
        } else build(sizes.firstOrNull())
        mgr.updateAppWidget(appWidgetId, views)
    }

    /** Sizes (dp) the launcher reports: every one on API 31+, else the portrait one (minWidth x maxHeight). Empty = unknown. */
    private fun widgetSizes(options: Bundle): List<SizeF> {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            @Suppress("DEPRECATION")
            val list = options.getParcelableArrayList<SizeF>(AppWidgetManager.OPTION_APPWIDGET_SIZES)
            if (!list.isNullOrEmpty()) return list
        }
        val w = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH)
        val h = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT)
        return if (w > 0 && h > 0) listOf(SizeF(w.toFloat(), h.toFloat())) else emptyList()
    }

    /** Places the TextClock over the casing's LCD; with no known size it stays hidden rather than land on the casing. */
    private fun setClock(context: Context, views: RemoteViews, clock: WidgetVpet.Clock?) {
        views.setViewVisibility(R.id.widget_clock, if (clock != null) View.VISIBLE else View.GONE)
        if (clock == null) return
        val d = context.resources.displayMetrics.density
        views.setViewPadding(R.id.widget_clock, 0, (clock.topDp * d).toInt(), (clock.rightDp * d).toInt(), 0)
        views.setTextViewTextSize(R.id.widget_clock, TypedValue.COMPLEX_UNIT_DIP, clock.textDp)
    }

    /** Os quadros nos 2 ImageViews do ViewFlipper; sem memória, a moldura [fallbackRes] parada nos dois. */
    private fun setVpet(views: RemoteViews, frames: List<Bitmap>?, fallbackRes: Int) {
        for ((i, id) in intArrayOf(R.id.widget_vpet, R.id.widget_vpet_2).withIndex()) {
            if (frames != null) views.setImageViewBitmap(id, frames[i]) else views.setImageViewResource(id, fallbackRes)
        }
    }

    private fun prefsOf(context: Context) = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    /**
     * Os 2 quadros do V-Pet (casco + LCD + Soulmon + fala + ícones de estado; o 2º com o Soulmon respirando, D-47) para a
     * geometria [geo], um para cada ImageView do ViewFlipper; `null` sem memória.
     * Usado pelo Cage, pelo Companheiro e pelo topo do widget grande da Home ([renderHome]).
     */
    private fun vpetBitmaps(context: Context, geo: WidgetVpet.Layout): List<Bitmap>? {
        val prefs = prefsOf(context)
        val spriteId = resolveSprite(
            context,
            prefs.getString("current_stage", "rookie") ?: "rookie",
            prefs.getString("egg_type", "") ?: "",
            prefs.getString("branch_type", "data") ?: "data",
        )
        val food = WidgetVpet.foodTier(
            System.currentTimeMillis(),
            if (prefs.contains("hungry_at")) prefs.getLong("hungry_at", 0L) else null,
            if (prefs.contains("starving_at")) prefs.getLong("starving_at", 0L) else null,
        )
        val energy = WidgetVpet.energyLevel(
            if (prefs.contains("energy_points")) prefs.getInt("energy_points", 0) else 0,
            prefs.getInt("max_energy_points", 0),
        )
        val poop = prefs.getBoolean("has_poop", false)
        val casing = vpetCasing(context, prefs.getString("vpet_frame", ""))
        val sleeping = prefs.getBoolean("pet_sleeping", false)
        val bgName = WidgetVpet.bgDrawableName(prefs.getString("vpet_bg", ""))
        val bgRes = if (bgName != null) context.resources.getIdentifier(bgName, "drawable", context.packageName) else 0
        return try {
            val line = adaptiveLine(context)
            List(2) { drawVpet(context, geo, spriteId, line, food, energy, poop, casing, sleeping, bgRes, it) }
        } catch (e: OutOfMemoryError) {
            null
        }
    }

    /**
     * WIDGET GRANDE DA HOME, vertical, desacoplado (D-56): o V-Pet em cima com a moldura e o fundo que o jogador escolheu
     * (mesmo bitmap do Cage) e, embaixo, um card escuro semitransparente de cantos arredondados com as tarefas e hábitos de
     * hoje, com check ([WidgetHomeTasksService]). Baixo demais (< 220dp) o V-Pet sai e fica só o card. Tocar no V-Pet ou no
     * título abre o jogo; o check só marca ([SoulmonWidgetHomeProvider]).
     */
    fun renderHome(
        context: Context,
        mgr: AppWidgetManager,
        appWidgetId: Int,
        options: Bundle = mgr.getAppWidgetOptions(appWidgetId),
    ) {
        val prefs = prefsOf(context)
        val petName = prefs.getString("pet_name", "Soulmon") ?: "Soulmon"
        val fresh = WidgetHomeTasks.isFresh(System.currentTimeMillis(), if (prefs.contains("day_ends_at")) prefs.getLong("day_ends_at", 0L) else null)
        val tab = homeTab(context, appWidgetId)
        val agendaTab = tab == WidgetAgenda.TAB_AGENDA
        val listTab = tab == WidgetLista.TAB_LIST
        val empty = context.getString(
            when {
                listTab -> R.string.widget_home_list_empty
                !fresh -> R.string.widget_home_empty_stale
                agendaTab -> R.string.widget_home_agenda_empty
                else -> R.string.widget_home_empty_today
            },
        )
        val allPast = agendaTab && WidgetAgenda.allPast(homeAgendaItems(context), nowMin())
        // Agenda abre no primeiro "Próximos" (os de antes ficam acima, rolando).
        val scrollTo = if (agendaTab) WidgetAgenda.firstNextIndex(homeRows(context, tab)) else 0
        val title = WidgetHomeLayout.textSpec(options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH)).titleSp
        val top = vpetBitmaps(context, WidgetVpet.CAGE)
        val topFallback = vpetCasing(context, prefs.getString("vpet_frame", "")).res

        fun build(withPet: Boolean, size: SizeF?): RemoteViews {
            val views = RemoteViews(context.packageName, if (withPet) R.layout.widget_soulmon_home else R.layout.widget_soulmon_home_compact)
            if (withPet) {
                setVpet(views, top, topFallback)
                // 8 = the root's 4dp padding on each side; the casing is top-aligned in its wrap_content box.
                setClock(context, views, size?.let { WidgetVpet.clock(WidgetVpet.CAGE, it.width - 8, it.height - 8, false) })
            }
            views.setTextViewText(R.id.widget_home_title, petName)
            views.setTextViewTextSize(R.id.widget_home_title, TypedValue.COMPLEX_UNIT_SP, title)
            val svc = Intent(context, WidgetHomeTasksService::class.java).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId)
            svc.data = Uri.parse(svc.toUri(Intent.URI_INTENT_SCHEME)) // um adapter por instância
            @Suppress("DEPRECATION")
            views.setRemoteAdapter(R.id.widget_home_list, svc)
            views.setEmptyView(R.id.widget_home_list, R.id.widget_home_empty)
            views.setTextViewText(R.id.widget_home_empty, empty)
            // Template do check: broadcast EXPLÍCITO para o provider; MUTABLE porque cada linha completa o id (fill-in).
            val check = Intent(context, SoulmonWidgetHomeProvider::class.java).setAction(SoulmonWidgetHomeProvider.ACTION_CHECK)
            val mutable = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) PendingIntent.FLAG_MUTABLE else 0
            views.setPendingIntentTemplate(
                R.id.widget_home_list,
                PendingIntent.getBroadcast(context, appWidgetId, check, PendingIntent.FLAG_UPDATE_CURRENT or mutable),
            )
            attachClick(context, views)
            // W-3: abas. O toque troca a aba guardada DESTE widget e redesenha, sem abrir o app.
            for ((viewId, t, label) in listOf(
                Triple(R.id.widget_home_tab_todo, WidgetAgenda.TAB_TODO, R.string.widget_home_tab_todo),
                Triple(R.id.widget_home_tab_agenda, WidgetAgenda.TAB_AGENDA, R.string.widget_home_tab_agenda),
                Triple(R.id.widget_home_tab_list, WidgetLista.TAB_LIST, R.string.widget_home_tab_list),
            )) {
                val on = t == tab
                views.setInt(viewId, "setBackgroundResource", if (on) R.drawable.widget_home_tab_on else 0)
                views.setTextColor(viewId, if (on) Color.parseColor("#F2E3C6") else Color.parseColor("#BFD9D6"))
                views.setContentDescription(
                    viewId,
                    context.getString(if (on) R.string.widget_home_tab_selected else R.string.widget_home_tab_other, context.getString(label)),
                )
                val tabIntent = Intent(context, SoulmonWidgetHomeProvider::class.java)
                    .setAction(SoulmonWidgetHomeProvider.ACTION_TAB)
                    .setData(Uri.parse("soulmon-widget://tab/$appWidgetId/$t"))
                    .putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId)
                    .putExtra(SoulmonWidgetHomeProvider.EXTRA_TAB, t)
                views.setOnClickPendingIntent(
                    viewId,
                    PendingIntent.getBroadcast(context, appWidgetId, tabIntent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE),
                )
            }
            // Agenda vazia ou encerrada: o toque abre o Planejar o dia (deep link), não só o jogo.
            views.setViewVisibility(R.id.widget_home_footer, if (allPast) android.view.View.VISIBLE else android.view.View.GONE)
            if (agendaTab && fresh) {
                val plan = PendingIntent.getActivity(
                    context, 1,
                    Intent(Intent.ACTION_VIEW, Uri.parse(WidgetAgenda.PLAN_DAY_URL)).setPackage(context.packageName).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
                )
                views.setOnClickPendingIntent(R.id.widget_home_empty, plan)
                views.setOnClickPendingIntent(R.id.widget_home_footer, plan)
            }
            // Aba List: botão "Editar" embaixo (mesmo rodapé da Agenda). Sempre escreve texto/fundo porque o launcher reaplica a view.
            views.setInt(R.id.widget_home_footer, "setBackgroundResource", if (listTab) R.drawable.widget_home_tab_on else 0)
            views.setTextViewText(R.id.widget_home_footer, context.getString(if (listTab) R.string.widget_home_list_edit else R.string.widget_home_agenda_over))
            // Lista (botão Editar ou lista vazia): o toque abre a Lista no jogo (deep link), onde ela é montada.
            if (listTab) {
                val abre = PendingIntent.getActivity(
                    context, 2,
                    Intent(Intent.ACTION_VIEW, Uri.parse(WidgetLista.EDIT_URL)).setPackage(context.packageName).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
                )
                views.setOnClickPendingIntent(R.id.widget_home_empty, abre)
                views.setViewVisibility(R.id.widget_home_footer, android.view.View.VISIBLE)
                views.setOnClickPendingIntent(R.id.widget_home_footer, abre)
            }
            if (scrollTo > 0) views.setScrollPosition(R.id.widget_home_list, scrollTo)
            return views
        }

        val sizes = widgetSizes(options)
        val views = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            // Real sizes when the launcher gives them (the clock sits on the casing); else the fixed breakpoints, without clock.
            RemoteViews(
                if (sizes.size > 1) sizes.associateWith { build(WidgetHomeLayout.showPet(it.width.toInt(), it.height.toInt()), it) }
                else WidgetHomeLayout.SIZE_KEYS.associate { SizeF(it.widthDp, it.heightDp) to build(it.withPet, sizes.firstOrNull()) },
            )
        } else {
            build(
                WidgetHomeLayout.showPet(
                    options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH),
                    options.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT),
                ),
                sizes.firstOrNull(),
            )
        }
        mgr.updateAppWidget(appWidgetId, views)
        @Suppress("DEPRECATION")
        mgr.notifyAppWidgetViewDataChanged(appWidgetId, R.id.widget_home_list)
    }

    /** Redesenha só os widgets da Home (depois de um check). */
    fun updateHome(context: Context) {
        val mgr = AppWidgetManager.getInstance(context)
        for (id in mgr.getAppWidgetIds(ComponentName(context, SoulmonWidgetHomeProvider::class.java))) renderHome(context, mgr, id)
    }

    /**
     * A lista que o widget da Home mostra: `tasks_json` do app, só no dia em que foi escrita (`day_ends_at`), com os checks
     * ainda na fila aparecendo como feitos (otimista) até o app drenar.
     */
    fun homeTaskItems(context: Context): List<WidgetHomeTasks.Item> {
        val prefs = prefsOf(context)
        val dayEndsAt = if (prefs.contains("day_ends_at")) prefs.getLong("day_ends_at", 0L) else null
        if (!WidgetHomeTasks.isFresh(System.currentTimeMillis(), dayEndsAt)) return emptyList()
        val items = WidgetHomeTasks.sanitize(WidgetHomeTasks.Json.parse(prefs.getString("tasks_json", null)))
        return WidgetHomeTasks.withPending(items, WidgetEventQueue.pendingDoneKeys(WidgetEventQueue.Store.read(context)))
    }

    /** Aba Agenda: `agenda_json` do app (só no dia em que foi escrito), com o toque ainda na fila valendo até o app drenar. */
    fun homeAgendaItems(context: Context): List<WidgetAgenda.Item> {
        val prefs = prefsOf(context)
        val dayEndsAt = if (prefs.contains("day_ends_at")) prefs.getLong("day_ends_at", 0L) else null
        if (!WidgetHomeTasks.isFresh(System.currentTimeMillis(), dayEndsAt)) return emptyList()
        val items = WidgetAgenda.sanitize(WidgetAgenda.Json.parse(prefs.getString("agenda_json", null)))
        return WidgetAgenda.withPending(items, WidgetEventQueue.pendingAppt(WidgetEventQueue.Store.read(context), agendaDay(context)))
    }

    /** Aba List: `lista_json` do app (sem dia), com o toque ainda na fila valendo até o app drenar. */
    fun homeListItems(context: Context): List<WidgetHomeTasks.Item> {
        val items = WidgetLista.sanitize(WidgetLista.Json.parse(prefsOf(context).getString("lista_json", null)))
        return WidgetLista.withPending(items, WidgetEventQueue.pendingList(WidgetEventQueue.Store.read(context)))
    }

    /** O dia dos checks da Agenda: o `playerDayIso` que o app mandou; sem ele (APK/app velho), a data do aparelho. */
    fun agendaDay(context: Context): String =
        prefsOf(context).getString("agenda_day", null)?.takeIf { WidgetAgenda.isDay(it) } ?: java.time.LocalDate.now().toString()

    private fun nowMin(): Int = java.time.LocalTime.now().let { it.hour * 60 + it.minute }

    /** As linhas da aba (com títulos de seção). */
    fun homeRows(context: Context, tab: String): List<WidgetAgenda.Row> =
        if (tab == WidgetLista.TAB_LIST) {
            WidgetLista.rows(homeListItems(context))
        } else if (tab == WidgetAgenda.TAB_AGENDA) {
            WidgetAgenda.agendaRows(homeAgendaItems(context), nowMin(), R.string.widget_home_section_earlier, R.string.widget_home_section_next)
        } else WidgetAgenda.todoRows(homeTaskItems(context), R.string.widget_home_section_tasks, R.string.widget_home_section_habits)

    /** A aba de cada widget (dono: abre na última escolhida). */
    fun homeTab(context: Context, widgetId: Int): String = WidgetAgenda.normalizeTab(prefsOf(context).getString("home_tab_$widgetId", null))

    fun setHomeTab(context: Context, widgetId: Int, tab: String) {
        prefsOf(context).edit().putString("home_tab_$widgetId", WidgetAgenda.normalizeTab(tab)).apply()
    }

    /** A moldura a desenhar: o arquivo baixado (se valido em disco) e, por baixo, o drawable embutido / padrao. */
    class Casing(val res: Int, val file: java.io.File?)

    /**
     * Ordem (WidgetFrameStore.resolveSource): cache em disco valido > drawable embutido (as 20 do APK) > casco padrao.
     * So le o disco; nunca faz rede, nunca lanca, nunca devolve `res` 0.
     */
    private fun vpetCasing(context: Context, frameId: String?): Casing {
        val bundled = bundledCasingRes(context, frameId)
        val file = WidgetFrameStore.Disk.cachedFrame(context, frameId)
        return Casing(WidgetVpet.pickCasing(bundled, R.drawable.vpet_moldura), file)
    }

    /** The embedded casing for the id if the art is in the APK, else 0. */
    private fun bundledCasingRes(context: Context, frameId: String?): Int {
        val name = WidgetVpet.frameDrawableName(frameId) ?: return 0
        return context.resources.getIdentifier(name, "drawable", context.packageName)
    }

    /** Decodes the casing: the downloaded PNG only if it is exactly 576x384, else the embedded/default drawable. */
    private fun decodeCasing(context: Context, casing: Casing, raw: BitmapFactory.Options): Bitmap? {
        casing.file?.let { f ->
            try {
                val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
                BitmapFactory.decodeFile(f.path, bounds)
                if (bounds.outWidth == WidgetVpet.W && bounds.outHeight == WidgetVpet.H) {
                    val opts = BitmapFactory.Options().apply { inScaled = false; inPreferredConfig = Bitmap.Config.ARGB_8888 }
                    BitmapFactory.decodeFile(f.path, opts)?.let { return it }
                }
            } catch (e: Exception) {
                // arquivo ruim: cai na embutida
            }
        }
        // A variant that fails to decode (corrupt/oversized art) falls back to the default casing instead of a bare LCD.
        return BitmapFactory.decodeResource(context.resources, casing.res, raw)
            ?: BitmapFactory.decodeResource(context.resources, R.drawable.vpet_moldura, raw)
    }

    private fun drawVpet(
        context: Context, geo: WidgetVpet.Layout, spriteId: Int, line: String,
        food: WidgetVpet.FoodTier, energy: WidgetVpet.EnergyLevel, poop: Boolean, casing: Casing,
        sleeping: Boolean, bgRes: Int, frame: Int,
    ): Bitmap {
        val raw = BitmapFactory.Options().apply { inScaled = false }
        val out = Bitmap.createBitmap(geo.w, geo.h, Bitmap.Config.ARGB_8888)
        val c = Canvas(out)
        val crisp = Paint().apply { isFilterBitmap = false; isAntiAlias = false }

        // LCD, scene and scanlines live in the casing's own coordinates: shifted down by `geo.casingY` (0 in the Cage).
        c.save()
        c.translate(0f, geo.casingY.toFloat())
        // LCD, a few px larger than the opening so the casing's inner edge hides the seam.
        val lcd = Paint().apply { color = Color.parseColor("#0F2A29") }
        c.drawRect(
            (WidgetVpet.SCREEN_L - 4).toFloat(), (WidgetVpet.SCREEN_T - 4).toFloat(),
            (WidgetVpet.SCREEN_R + 4).toFloat(), (WidgetVpet.SCREEN_B + 4).toFloat(), lcd,
        )
        // Equipped scene behind the creature (thumbnail in the APK; absent = plain LCD), dimmed so text and icons stay legible.
        if (bgRes != 0) {
            BitmapFactory.decodeResource(context.resources, bgRes, raw)?.let { bg ->
                c.drawBitmap(bg, null, Rect(WidgetVpet.SCREEN_L, WidgetVpet.SCREEN_T, WidgetVpet.SCREEN_R, WidgetVpet.SCREEN_B), Paint(Paint.FILTER_BITMAP_FLAG))
                bg.recycle()
                c.drawRect(
                    WidgetVpet.SCREEN_L.toFloat(), WidgetVpet.SCREEN_T.toFloat(), WidgetVpet.SCREEN_R.toFloat(), WidgetVpet.SCREEN_B.toFloat(),
                    Paint().apply { color = Color.argb(120, 7, 20, 19) },
                )
            }
        }
        val scan = Paint().apply { color = Color.argb(46, 0, 0, 0) }
        var y = WidgetVpet.SCREEN_T
        while (y < WidgetVpet.SCREEN_B) {
            c.drawRect(WidgetVpet.SCREEN_L.toFloat(), y.toFloat(), WidgetVpet.SCREEN_R.toFloat(), (y + 1).toFloat(), scan)
            y += 3
        }
        c.restore()

        // Creature (square, as large as the sprite box allows, centred horizontally, on the floor) and the sleep Z next to it:
        // dark/dim when awake, lit (warm glow) while asleep. Drawn text, no asset needed. In the Cage they go UNDER the casing,
        // in the Companion they stand out in front of it.
        fun creature() {
            val box = WidgetVpet.creatureBox(geo, frame)
            (WidgetOwnSprite.load(context, 256) ?: BitmapFactory.decodeResource(context.resources, spriteId, raw))?.let {
                c.drawBitmap(it, null, Rect(box.l, box.t, box.r, box.b), crisp)
                it.recycle()
            }
            val zb = geo.sleepZ
            val zp = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
                textSize = zb.h.toFloat()
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
                textAlign = Paint.Align.CENTER
                if (sleeping) { color = Color.parseColor("#FFE680"); setShadowLayer(8f, 0f, 0f, Color.parseColor("#FFB300")) }
                else { color = Color.BLACK; alpha = 70 }
            }
            c.drawText("Z", (zb.l + zb.w / 2).toFloat(), (zb.b - 4).toFloat(), zp)
        }
        if (!geo.spriteOverCasing) creature()

        // Speech text, white, shrunk until it fits the box; ellipsized as the last resort.
        val tb = geo.text
        val tp = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.WHITE
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
        }
        fun layout(sizePx: Float, maxLines: Int): StaticLayout {
            tp.textSize = sizePx
            return StaticLayout.Builder.obtain(line, 0, line.length, tp, tb.w)
                .setAlignment(Layout.Alignment.ALIGN_NORMAL)
                .setMaxLines(maxLines)
                .setEllipsize(TextUtils.TruncateAt.END)
                .build()
        }
        var size = 26f
        var lay = layout(size, Int.MAX_VALUE)
        while (lay.height > tb.h && size > 13f) {
            size -= 1f
            lay = layout(size, Int.MAX_VALUE)
        }
        if (lay.height > tb.h) {
            val fit = (tb.h / (lay.height / lay.lineCount.toFloat())).toInt().coerceAtLeast(1)
            lay = layout(size, fit)
        }
        c.save()
        c.clipRect(tb.l, tb.t, tb.r, tb.b)
        c.translate(tb.l.toFloat(), tb.t + (tb.h - lay.height) / 2f)
        lay.draw(c)
        c.restore()

        // Status icons, as in the game: food (whole meat / half meat / bone only, always in colour), poop (dark silhouette
        // when there is none) and the energy bolt (dark = none, half-filled = some, full = full).
        val row = geo.iconRow
        val iy = row.t + (row.h - WidgetVpet.ICON) / 2
        fun dim() = Paint(crisp).apply {
            colorFilter = PorterDuffColorFilter(Color.BLACK, PorterDuff.Mode.SRC_IN)
            alpha = 70
        }
        fun icon(resId: Int, x: Int, active: Boolean) {
            val ic = BitmapFactory.decodeResource(context.resources, resId, raw) ?: return
            c.drawBitmap(ic, null, Rect(x, iy, x + WidgetVpet.ICON, iy + WidgetVpet.ICON), if (active) crisp else dim())
            ic.recycle()
        }
        icon(
            when (food) {
                WidgetVpet.FoodTier.FED -> R.drawable.vpet_fome_cheio
                WidgetVpet.FoodTier.FAIR -> R.drawable.vpet_fome_medio
                WidgetVpet.FoodTier.STARVING -> R.drawable.vpet_fome_faminto
            },
            row.l, true,
        )
        val step = WidgetVpet.ICON + WidgetVpet.ICON_GAP
        icon(R.drawable.fx_poop, row.l + step, poop)
        // The bolt is taller than wide (89x128): fit the icon height, centre in the slot.
        BitmapFactory.decodeResource(context.resources, R.drawable.vpet_icon_energia, raw)?.let { bolt ->
            val w = (WidgetVpet.ICON * bolt.width / bolt.height.toFloat()).toInt().coerceAtLeast(1)
            val bx = row.l + 2 * step + (WidgetVpet.ICON - w) / 2
            val dst = Rect(bx, iy, bx + w, iy + WidgetVpet.ICON)
            when (energy) {
                WidgetVpet.EnergyLevel.FULL -> c.drawBitmap(bolt, null, dst, crisp)
                WidgetVpet.EnergyLevel.EMPTY -> c.drawBitmap(bolt, null, dst, dim())
                WidgetVpet.EnergyLevel.HALF -> {
                    c.drawBitmap(bolt, null, dst, dim())
                    c.save()
                    c.clipRect(dst.left, dst.top + dst.height() / 2, dst.right, dst.bottom)
                    c.drawBitmap(bolt, null, dst, crisp)
                    c.restore()
                }
            }
            bolt.recycle()
        }

        // Casing on top (downloaded art when valid on disk, else the embedded one, else the default).
        decodeCasing(context, casing, raw)?.let {
            c.drawBitmap(it, 0f, geo.casingY.toFloat(), crisp)
            it.recycle()
        }
        if (geo.spriteOverCasing) creature()
        return out
    }

    // Refresh every active instance of all widget variants.
    fun updateAll(context: Context) {
        val mgr = AppWidgetManager.getInstance(context)
        for (id in mgr.getAppWidgetIds(ComponentName(context, SoulmonWidgetProvider::class.java)))
            renderFull(context, mgr, id, R.layout.widget_soulmon)
        for (id in mgr.getAppWidgetIds(ComponentName(context, SoulmonWidgetVerticalProvider::class.java)))
            renderFull(context, mgr, id, R.layout.widget_soulmon_vertical)
        for (id in mgr.getAppWidgetIds(ComponentName(context, SoulmonWidgetPetProvider::class.java)))
            renderPet(context, mgr, id, R.layout.widget_soulmon_pet)
        for (id in mgr.getAppWidgetIds(ComponentName(context, SoulmonWidgetChatProvider::class.java)))
            renderChat(context, mgr, id, R.layout.widget_soulmon_chat)
        for (id in mgr.getAppWidgetIds(ComponentName(context, SoulmonWidgetScreenProvider::class.java)))
            renderScreen(context, mgr, id, R.layout.widget_soulmon_screen)
        for (id in mgr.getAppWidgetIds(ComponentName(context, SoulmonWidgetAdaptiveProvider::class.java)))
            renderAdaptive(context, mgr, id)
        for (id in mgr.getAppWidgetIds(ComponentName(context, SoulmonWidgetClearProvider::class.java)))
            renderClear(context, mgr, id)
        for (id in mgr.getAppWidgetIds(ComponentName(context, SoulmonWidgetVpetProvider::class.java)))
            renderVpet(context, mgr, id)
        for (id in mgr.getAppWidgetIds(ComponentName(context, SoulmonWidgetCompanionProvider::class.java)))
            renderCompanion(context, mgr, id)
        for (id in mgr.getAppWidgetIds(ComponentName(context, SoulmonWidgetHomeProvider::class.java)))
            renderHome(context, mgr, id)
    }

    private fun attachClick(context: Context, views: RemoteViews) {
        val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName) ?: return
        val pi = PendingIntent.getActivity(
            context, 0, launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        views.setOnClickPendingIntent(R.id.widget_root, pi)
    }

    /**
     * O sprite do widget, SEMPRE arte nossa (20/10/2026, §138: a árvore genérica do gato-coruja
     * foi aposentada, como no app web — D-104).
     *
     * Mesma regra do app (`getSpriteForStage`, src/utils/sprites.ts):
     *  1. `pet_line == "corvo"` → a forma do corvinho (`CORVO_SPRITES`);
     *  2. `pet_line` = id de um dos 5 INICIAIS (`STARTER_SPRITES`) → o sprite do jogador
     *     (um só, o mesmo em todos os estágios — limitação declarada da arte);
     *  3. sem linha (app antigo, linha aposentada, save sem `demoCharacterId`) → um inicial
     *     por HASH ESTÁVEL do id do estágio (`fallbackStarterId`, igual a `fallbackStarterFor`).
     *
     * `eggType` e `branchType` seguem na assinatura (os chamadores os passam); o id do
     * estágio já carrega o galho.
     */
    private fun resolveSprite(context: Context, stage: String, eggType: String, branchType: String): Int {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val line = prefs.getString("pet_line", "") ?: ""
        if (line == "corvo") {
            return CORVO_SPRITES[stage.lowercase()] ?: R.drawable.sprite_corvo_rookie
        }
        return STARTER_SPRITES[line] ?: STARTER_SPRITES.getValue(fallbackStarterId(stage))
    }

    /**
     * Os 5 iniciais → drawable em `drawable-nodpi/` (256², gerados por
     * `tools/gerar-sprites-widget.mjs` a partir de `src/assets/soulmon/starters/<id>.png`).
     * A ORDEM é a de `STARTER_IDS` (src/utils/sprites.ts): o hash abaixo indexa por ela.
     * Paridade travada por `widgetSprites.contract.test.ts`, que lê este fonte.
     */
    val STARTER_SPRITES: Map<String, Int> = linkedMapOf(
        "industrial" to R.drawable.sprite_starter_industrial,
        "nascente" to R.drawable.sprite_starter_nascente,
        "alento" to R.drawable.sprite_starter_alento,
        "vida" to R.drawable.sprite_starter_vida,
        "meteoro" to R.drawable.sprite_starter_meteoro,
    )

    /**
     * Espelho EXATO de `fallbackStarterFor`/`hashId` (src/utils/sprites.ts):
     * `h = (h * 31 + charCode) >>> 0` sobre o id em minúsculas, módulo 5, indexando os iniciais
     * na ordem acima. `Long` mascarado em 32 bits imita o `>>> 0` do JS (sem sinal).
     */
    private fun fallbackStarterId(stage: String): String {
        var h = 0L
        for (c in stage.lowercase()) h = (h * 31L + c.code.toLong()) and 0xFFFFFFFFL
        val ids = STARTER_SPRITES.keys.toList()
        return ids[(h % ids.size).toInt()]
    }

    /**
     * As 11 formas do corvinho → drawable em `drawable-nodpi/` (cópia 256² de
     * `src/assets/soulmon/corvo/corvo-<forma>-256.png`). Tabela FECHADA com
     * `R.drawable.*` (erro de compilação se um arquivo faltar), e a paridade com
     * `CORVO_FORM_IDS` (src/utils/corvoPet.ts) é travada por
     * `widgetSemCobranca.contract.test.ts`, que lê este fonte.
     */
    private val CORVO_SPRITES: Map<String, Int> = mapOf(
        "rookie" to R.drawable.sprite_corvo_rookie,
        "champion-power" to R.drawable.sprite_corvo_champion_power,
        "champion-harmony" to R.drawable.sprite_corvo_champion_harmony,
        "champion-benevolence" to R.drawable.sprite_corvo_champion_benevolence,
        "ultimate-power" to R.drawable.sprite_corvo_ultimate_power,
        "ultimate-harmony" to R.drawable.sprite_corvo_ultimate_harmony,
        "ultimate-benevolence" to R.drawable.sprite_corvo_ultimate_benevolence,
        "mega-power" to R.drawable.sprite_corvo_mega_power,
        "mega-harmony" to R.drawable.sprite_corvo_mega_harmony,
        "mega-benevolence" to R.drawable.sprite_corvo_mega_benevolence,
        "ultra" to R.drawable.sprite_corvo_ultra,
    )

    /**
     * O nome do estágio do Bosque da Guilda (`grove_stage`), ou `null` = a linha SOME.
     * Só o NOME do lugar: sem número, sem "faltam", sem membros, sem barra. Tabela
     * FECHADA de ids; o texto vem de `res/values` (EN) e `res/values-pt` (PT), que o
     * Android escolhe pelo idioma do aparelho.
     */
    private fun groveStageLabel(context: Context, stageId: String?): String? {
        val res = when (stageId) {
            "clareira" -> R.string.widget_grove_clareira
            "ramagem" -> R.string.widget_grove_ramagem
            "copa" -> R.string.widget_grove_copa
            "mata" -> R.string.widget_grove_mata
            "bosque-antigo" -> R.string.widget_grove_bosque_antigo
            else -> return null
        }
        return context.getString(res)
    }

    /**
     * O rótulo do estágio, lido do PREFIXO do id.
     *
     * ⚠️ Isto era uma tabela com ~30 nomes de personagem da Bandai mapeando
     * espécie → nível, apagada em 07/09/2026 pelo mesmo motivo dos drawables.
     * Ela nem funcionava: a árvore de hoje nasce em `rookie` e usa
     * `champion-power` / `mega-harmony` / `ultra`, então TODO estágio real caía
     * no `else`. Trinta nomes de terceiro no APK para descrever criaturas que
     * o app não tem mais.
     */
    // Nomes do jogo (STAGE_NAMES em src/utils/oracle/base.ts), nunca os nomes internos.
    private fun stageLabel(context: Context, stage: String): String = when (stage.substringBefore('-')) {
        "rookie" -> context.getString(R.string.widget_stage_rookie)
        "champion" -> context.getString(R.string.widget_stage_champion)
        "ultimate", "perfeito" -> context.getString(R.string.widget_stage_ultimate)
        "mega" -> context.getString(R.string.widget_stage_mega)
        "ultra" -> context.getString(R.string.widget_stage_ultra)
        else -> context.getString(R.string.widget_stage_rookie)
    }

    /**
     * WP2.6 — a frase do widget passa a saber de HÁBITO.
     *
     * Ela só sabia de tarefas do dia e HP: o motor de constância — a peça mais
     * central do produto — era invisível na única superfície que a pessoa vê
     * sem abrir o app.
     *
     * Duas regras herdadas do app, e as duas importam aqui mais do que lá,
     * porque o widget fica na tela inicial o dia inteiro:
     *  · **nada de "%" cru na tela.** A constância entra como ESTADO ("de pé
     *    firme"), nunca como nota — porcentagem num quadradinho da tela
     *    inicial é um boletim permanente.
     *  · **a intervenção vem antes de tudo**, e é convite: quem faltou duas
     *    vezes seguidas recebe a versão de cinco minutos, não uma cobrança.
     * `-1` é AUSÊNCIA de dado (app antigo, sem hábito) e cai no texto de
     * sempre — nunca em "0%".
     */
}
