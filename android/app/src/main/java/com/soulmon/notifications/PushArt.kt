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

    fun largeIconFor(tag: String?): Int =
        PREFIXES.firstOrNull { tag?.startsWith(it.first) == true }?.second ?: R.drawable.push_large
}
