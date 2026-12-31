package com.soulmon.wallpaper

import android.app.WallpaperManager
import android.content.ActivityNotFoundException
import android.content.ComponentName
import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.Button
import android.widget.ImageView
import android.widget.SeekBar
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import com.soulmon.R

/** Ajustes do papel de parede vivo: abre a prévia do Android e guarda a altura. */
class WallpaperSetupActivity : AppCompatActivity() {
    private lateinit var store: WallpaperStore
    private val art by lazy { WallpaperArt(applicationContext) }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        store = WallpaperStore(this)
        setContentView(R.layout.activity_wallpaper_setup)
        val pad = (20 * resources.displayMetrics.density).toInt()
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.wallpaper_scroll)) { v, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            v.setPadding(pad + bars.left, pad + bars.top, pad + bars.right, pad + bars.bottom)
            insets
        }
        findViewById<Button>(R.id.wallpaper_activate).setOnClickListener { openPreview() }
        findViewById<SeekBar>(R.id.wallpaper_height).apply {
            val span = WallpaperScene.GROUND_MAX - WallpaperScene.GROUND_MIN
            progress = ((WallpaperScene.GROUND_MAX - store.ground) / span * max).toInt()
            setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                override fun onProgressChanged(bar: SeekBar, value: Int, fromUser: Boolean) {
                    if (fromUser) store.ground = WallpaperScene.GROUND_MAX - span * value / bar.max
                }
                override fun onStartTrackingTouch(bar: SeekBar) {}
                override fun onStopTrackingTouch(bar: SeekBar) {}
            })
        }
    }

    override fun onResume() {
        super.onResume()
        showTrip()
    }

    /** A viagem e o último achado. O papel de parede é quem encerra a viagem; aqui só se lê, manda ou chama de volta. */
    private fun showTrip() {
        val now = SoulmonWallpaperService.clock()
        val trip = store.trip
        findViewById<TextView>(R.id.wallpaper_trip_status).text = when {
            trip == null -> getString(R.string.wallpaper_trip_home)
            Expedition.isBack(trip, now) -> getString(R.string.wallpaper_trip_back)
            else -> getString(R.string.wallpaper_trip_away, Expedition.durationText(Expedition.remainingMs(trip, now)))
        }
        findViewById<Button>(R.id.wallpaper_trip_button).apply {
            visibility = if (trip != null && Expedition.isBack(trip, now)) View.GONE else View.VISIBLE
            setText(if (trip == null) R.string.wallpaper_trip_send else R.string.wallpaper_trip_recall)
            setOnClickListener {
                if (store.trip == null) store.sendOut(SoulmonWallpaperService.clock()) else store.callBack()
                showTrip()
            }
        }
        val last = art.finds.firstOrNull { it.id == store.lastFind }
        findViewById<View>(R.id.wallpaper_find).visibility = if (last == null) View.GONE else View.VISIBLE
        if (last == null) return
        findViewById<ImageView>(R.id.wallpaper_find_art).setImageBitmap(art.bitmap("find/${last.id}"))
        findViewById<TextView>(R.id.wallpaper_find_title).text = last.title
        findViewById<TextView>(R.id.wallpaper_find_text).text = last.text
        findViewById<TextView>(R.id.wallpaper_find_count).text = getString(R.string.wallpaper_find_count, store.finds.size, art.finds.size)
    }

    private fun openPreview() {
        val direct = Intent(WallpaperManager.ACTION_CHANGE_LIVE_WALLPAPER)
            .putExtra(WallpaperManager.EXTRA_LIVE_WALLPAPER_COMPONENT, ComponentName(this, SoulmonWallpaperService::class.java))
        for (intent in listOf(direct, Intent(WallpaperManager.ACTION_LIVE_WALLPAPER_CHOOSER))) try {
            startActivity(intent)
            return
        } catch (e: ActivityNotFoundException) {
            continue
        }
        Toast.makeText(this, R.string.wallpaper_unsupported, Toast.LENGTH_LONG).show()
    }
}
