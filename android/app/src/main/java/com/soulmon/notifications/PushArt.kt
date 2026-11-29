package com.soulmon.notifications

import com.soulmon.R

/**
 * A imagem de cada notificação local, pela TAG. Espelho de `functions/api/_pushArt.js` (o dono único), mesma ordem;
 * `src/plugins/notificacaoToque.contract.test.ts` trava as duas. Tag sem linha fica com a chama da marca.
 */
object PushArt {
    private val PREFIXES = listOf(
        "poop-" to R.drawable.push_banho,
        "pet-pantry" to R.drawable.push_comida,
        "meal-" to R.drawable.push_comida,
        "pet-energy-full" to R.drawable.push_energia,
        "pet-progress" to R.drawable.push_progresso,
        "pet-sleep-reminder" to R.drawable.push_sono,
        "pet-goodnight" to R.drawable.push_sono,
        "foco-" to R.drawable.push_foco,
        "task-" to R.drawable.push_lembrete,
        "activity-" to R.drawable.push_lembrete,
        "feira-" to R.drawable.push_feira,
    )

    /** Extra do intent da notificação local. */
    const val EXTRA_DESTINATION = "sm_dest"

    /** Telas que um toque pode pedir (lista fechada, igual a `PUSH_DESTINATIONS`). */
    val DESTINATIONS = listOf("home", "comida", "banho", "sono", "foco", "feira")

    fun destinationFor(tag: String?): String {
        val drawable = largeIconFor(tag)
        return when (drawable) {
            R.drawable.push_comida -> "comida"
            R.drawable.push_banho -> "banho"
            R.drawable.push_sono -> "sono"
            R.drawable.push_foco -> "foco"
            R.drawable.push_feira -> "feira"
            else -> "home"
        }
    }

    fun largeIconFor(tag: String?): Int =
        PREFIXES.firstOrNull { tag?.startsWith(it.first) == true }?.second ?: R.drawable.push_large
}
