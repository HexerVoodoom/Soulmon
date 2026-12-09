package com.soulmon.notifications

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.graphics.BitmapFactory
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat
import com.soulmon.MainActivity
import com.soulmon.R

class AlarmReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context, intent: Intent) {
        val title = intent.getStringExtra(EXTRA_TITLE) ?: "Soulmon"
        val body = intent.getStringExtra(EXTRA_BODY) ?: ""
        val notificationId = intent.getIntExtra(EXTRA_NOTIFICATION_ID, 0)
        // A TAG é a identidade que o FCM usa (`workers/fcm.js` manda
        // `android.notification.tag`). Sem ela, o mesmo aviso chegava DUAS
        // vezes no mesmo aparelho — uma pelo AlarmManager (por id) e outra
        // pelo FCM (por tag) —, porque tag ≠ id e o Android trata as duas
        // como notificações diferentes. Com a mesma tag, a segunda a chegar
        // SUBSTITUI a primeira, qualquer que seja a ordem.
        // Notificação repetida é a razão nº 1 pela qual alguém desliga push,
        // e desligar push é irreversível na prática.
        val tag = intent.getStringExtra(EXTRA_TAG)

        val notificationManager =
            context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

        createChannelIfNeeded(context, notificationManager)

        // O TOQUE: sem `contentIntent` o Android não faz NADA ao tocar (nem o `setAutoCancel` age) — era o defeito de
        // 29/11/2026. `getActivity` direto (trampoline por receiver é bloqueado no Android 12+); a `MainActivity` é
        // `singleTask`, então MAIN/LAUNCHER traz a tarefa aberta para a frente ou abre o app.
        val openApp = Intent(context, MainActivity::class.java)
            .setAction(Intent.ACTION_MAIN)
            .addCategory(Intent.CATEGORY_LAUNCHER)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            .putExtra(PushArt.EXTRA_DESTINATION, PushArt.destinationFor(tag))
        val contentIntent = PendingIntent.getActivity(
            context, notificationId, openApp,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        // Ícone mono = a chama (silhueta pintada no acento); acento `#0B6F68`
        // (`primary-ink` claro, 6,02:1 sobre a bandeja clara); ícone grande por TIPO (`PushArt`); sem tipo =
        // o mini-visor redondo com a chama (`push_large`, o MESMO PNG do Web
        // Push) — canvas Fora do app, D-F14/D-F15. O FCM (`workers/fcm.js`)
        // manda os mesmos `icon` e `color`; o FCM v1 não tem `largeIcon`, leva `image`.
        val notification = NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_notification)
            .setColor(0xFF0B6F68.toInt())
            .setLargeIcon(BitmapFactory.decodeResource(context.resources, PushArt.largeIconFor(tag)))
            .setContentIntent(contentIntent)
            .setContentTitle(title)
            .setContentText(body)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .build()

        // O id vai ZERO quando há tag, para casar com o padrão do FCM: o par
        // (tag, id) é a chave de substituição do Android, e o FCM não define id.
        if (tag != null) notificationManager.notify(tag, 0, notification)
        else notificationManager.notify(notificationId, notification)

        // Eventos do bicho (cocô, comida na pastinha, energia cheia, progresso) e o aviso da volta da
        // Missão da Feira (`feira-missao-volta`, `utils/feiraNotificacao.ts`) são de UMA vez:
        // a hora deles sai do estado de AGORA e não se repete amanhã. Sem apagar a entrada, o
        // BootReceiver os re-armaria no próximo reinício e o aparelho avisaria de um cocô que
        // não existe (REGISTRO §114). As refeições e o lembrete de deitar SÃO diários: ficam.
        if (tag != null && ONE_SHOT_PREFIXES.any { tag.startsWith(it) }) {
            context.getSharedPreferences("SoulmonAlarms", Context.MODE_PRIVATE)
                .edit().remove("alarm_${tag.hashCode()}").apply()
        }
    }

    private fun createChannelIfNeeded(context: Context, manager: NotificationManager) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            if (manager.getNotificationChannel(CHANNEL_ID) == null) {
                val channel = NotificationChannel(
                    CHANNEL_ID,
                    context.getString(R.string.alarm_channel_name),
                    NotificationManager.IMPORTANCE_HIGH
                ).apply {
                    description = context.getString(R.string.alarm_channel_description)
                }
                manager.createNotificationChannel(channel)
            }
        }
    }

    companion object {
        const val CHANNEL_ID = "soulmon_alarms"
        const val EXTRA_TITLE = "title"
        const val EXTRA_BODY = "body"
        const val EXTRA_NOTIFICATION_ID = "notification_id"
        const val EXTRA_TAG = "notification_tag"
        /** Tags de evento único — ver `onReceive`. Espelha `EVENT_PUSH_TAGS`/`poopPushCopy` de `_pushCopy.js`. */
        private val ONE_SHOT_PREFIXES = listOf("poop-event-", "pet-pantry", "pet-energy-full", "pet-progress", "feira-missao-volta")
    }
}
