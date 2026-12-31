package com.soulmon.papel

import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import com.soulmon.MainActivity
import com.soulmon.wallpaper.Expedition
import com.soulmon.wallpaper.SoulmonWallpaperService
import com.soulmon.wallpaper.WallpaperSetupActivity
import com.soulmon.wallpaper.WallpaperStore
import com.soulmon.widget.WidgetRenderer
import java.util.Calendar

/** Painel do APK de teste: um Soulmon de exemplo e botões que imitam o que o app faria. Não existe no app da loja. */
class PainelActivity : AppCompatActivity() {
    private val widget by lazy { getSharedPreferences(WidgetRenderer.PREFS_NAME, Context.MODE_PRIVATE) }
    private val relogio by lazy { RelogioProvider.prefs(this) }
    private lateinit var box: LinearLayout

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        if (!widget.contains("pet_name")) exemplo()
        val dp = resources.displayMetrics.density
        box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding((20 * dp).toInt(), (56 * dp).toInt(), (20 * dp).toInt(), (56 * dp).toInt())
        }
        setContentView(ScrollView(this).apply { addView(box) })
        texto("Papel de parede vivo: teste", 22f)
        texto("Este app não mexe no seu Soulmon de verdade. Ele começa com um Soulmon de exemplo.")
        botao("Abrir o papel de parede") { startActivity(Intent(this, WallpaperSetupActivity::class.java)) }
        texto("Simular", 18f)
        botao("Ver de dia") { hora(12) }
        botao("Ver de noite, acordado") { hora(20) }
        botao("Ver dormindo") { hora(23) }
        botao("Voltar à hora certa") { relogio.edit().remove(RelogioProvider.OFFSET).apply(); redesenhar() }
        botao("Trocar o cenário") { gira("vpet_bg", CENARIOS) }
        botao("Trocar o Soulmon") { gira("pet_line", WidgetRenderer.STARTER_SPRITES.keys.toList()) }
        botao("Concluir uma tarefa") { widget.edit().putInt("completed_tasks", widget.getInt("completed_tasks", 0) + 1).apply() }
        botao("Deixar com fome") { widget.edit().putLong("hungry_at", 1).remove("starving_at").apply() }
        botao("Deixar faminto") { widget.edit().putLong("hungry_at", 1).putLong("starving_at", 1).apply() }
        botao("Dar comida") { widget.edit().remove("hungry_at").remove("starving_at").apply() }
        botao("Trocar os móveis") { gira("decor", CASAS) }
        botao("Mandar explorar") { WallpaperStore(this).run { callBack(); sendOut(SoulmonWallpaperService.clock()) } }
        botao("Adiantar a volta") { relogio.edit().putLong(RelogioProvider.OFFSET, relogio.getLong(RelogioProvider.OFFSET, 0L) + Expedition.DURATION_MS).apply(); redesenhar() }
        texto("Opcional", 18f)
        botao("Abrir o jogo e entrar com e-mail e senha") { startActivity(Intent(this, MainActivity::class.java)) }
        botao("Voltar ao Soulmon de exemplo") { exemplo() }
        // Teste por linha de comando: `am start -n .../PainelActivity --es fazer "Ver de dia"`.
        intent.getStringExtra("fazer")?.let { botoes[it]?.invoke(); finish() }
    }

    private fun texto(t: String, sp: Float = 16f) = box.addView(TextView(this).apply {
        text = t
        textSize = sp
        setTextColor(getColor(com.soulmon.R.color.wallpaper_text))
        setPadding(0, 24, 0, 12)
    })

    private val botoes = mutableMapOf<String, () -> Unit>()

    private fun botao(t: String, acao: () -> Unit) {
        botoes[t] = acao
        box.addView(Button(this).apply {
            text = t
            isAllCaps = false
            setOnClickListener { acao() }
        })
    }

    private fun exemplo() = widget.edit().clear()
        .putString("pet_name", "Lumo").putString("current_stage", "rookie").putString("pet_line", "nascente")
        .putString("vpet_bg", CENARIOS[0]).putInt("completed_tasks", 0).putInt("total_tasks", 5).putString("decor", CASAS[0])
        .apply()

    private fun hora(h: Int) {
        val alvo = Calendar.getInstance().apply { set(Calendar.HOUR_OF_DAY, h); set(Calendar.MINUTE, 0) }
        relogio.edit().putLong(RelogioProvider.OFFSET, alvo.timeInMillis - System.currentTimeMillis()).apply()
        redesenhar()
    }

    private fun gira(chave: String, valores: List<String>) {
        val i = valores.indexOf(widget.getString(chave, null))
        widget.edit().putString(chave, valores[(i + 1) % valores.size]).apply()
    }

    /** Encosta nas prefs do papel de parede: ele escuta e redesenha. */
    private fun redesenhar() = WallpaperStore(this).run { prefs.edit().putLong("teste", SoulmonWallpaperService.clock()).apply() }

    private companion object {
        val CASAS = listOf(
            "rug=furn-rug;floor-left=furn-sofa;floor-right=furn-lamp;wall=furn-window",
            "rug=furn-grass;floor-left=furn-campfire;floor-right=furn-tent",
            "rug=conq-tapete;floor-left=furn-arcade-cab;floor-right=conq-trono;trophy=furn-crystal;wall=furn-garland",
            "",
        )
        val CENARIOS = listOf("bg-cozy-loft", "bg-campina", "bg-lakeside", "bg-forest", "bg-room", "bg-cavernas", "bg-snow")
    }
}
