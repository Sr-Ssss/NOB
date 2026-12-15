package app.nob.party

import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioManager
import android.media.AudioTrack
import android.os.Build
import android.util.Base64
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import java.nio.ByteBuffer
import java.nio.ByteOrder

/**
 * Sons da app tocados no Android nativo (15/12/2026): a WebView punha ~1 s entre o toque e o som.
 * O JS gera cada som (o mesmo sintetizador de `src/ui/sons.ts`) em PCM 16 bits mono à taxa nativa,
 * manda-o uma vez (`carregar`) e depois só pede `tocar` pelo id. AudioTrack estático, modo baixa latência.
 */
@CapacitorPlugin(name = "Sons")
class SonsPlugin : Plugin() {
    private val faixas = HashMap<String, AudioTrack>()

    /**
     * Saída sempre acordada (15/12): o Android põe a saída em espera ~3 s depois do último som e o
     * seguinte espera que ela reabra (centenas de ms em muitos telemóveis). Uma faixa de silêncio em
     * loop, com os mesmos atributos de baixa latência, mantém-na ativa enquanto a app está à frente.
     */
    private var acordado: AudioTrack? = null

    private fun atributos(): AudioAttributes = AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_GAME)
        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
        .build()

    private fun faixa(amostras: ShortArray, taxa: Int): AudioTrack {
        val formato = AudioFormat.Builder()
            .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
            .setSampleRate(taxa)
            .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
            .build()
        val b = AudioTrack.Builder()
            .setAudioAttributes(atributos())
            .setAudioFormat(formato)
            .setTransferMode(AudioTrack.MODE_STATIC)
            .setBufferSizeInBytes(amostras.size * 2)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) b.setPerformanceMode(AudioTrack.PERFORMANCE_MODE_LOW_LATENCY)
        val t = b.build()
        t.write(amostras, 0, amostras.size)
        return t
    }

    private fun acordar() {
        try {
            val t = acordado ?: run {
                val taxa = AudioTrack.getNativeOutputSampleRate(AudioManager.STREAM_MUSIC)
                val n = taxa / 10 // 100 ms de silêncio, repetido sem fim
                faixa(ShortArray(n), taxa).also {
                    it.setLoopPoints(0, n, -1)
                    acordado = it
                }
            }
            if (t.playState != AudioTrack.PLAYSTATE_PLAYING) t.play()
        } catch (_: Exception) {
            acordado?.release()
            acordado = null
        }
    }

    override fun load() = acordar()

    override fun handleOnResume() = acordar()

    override fun handleOnPause() {
        try {
            acordado?.pause()
        } catch (_: Exception) {
        }
    }

    @PluginMethod
    fun taxa(call: PluginCall) {
        val r = JSObject()
        r.put("taxa", AudioTrack.getNativeOutputSampleRate(AudioManager.STREAM_MUSIC))
        call.resolve(r)
    }

    @PluginMethod
    fun carregar(call: PluginCall) {
        val id = call.getString("id") ?: return call.reject("sem id")
        val pcm = call.getString("pcm") ?: return call.reject("sem pcm")
        val taxa = call.getInt("taxa") ?: return call.reject("sem taxa")
        try {
            val bytes = Base64.decode(pcm, Base64.DEFAULT)
            val amostras = ShortArray(bytes.size / 2)
            ByteBuffer.wrap(bytes).order(ByteOrder.LITTLE_ENDIAN).asShortBuffer().get(amostras)
            val t = faixa(amostras, taxa)
            synchronized(faixas) { faixas.put(id, t)?.release() }
            call.resolve()
        } catch (e: Exception) {
            call.reject(e.message ?: "erro")
        }
    }

    @PluginMethod
    fun tocar(call: PluginCall) {
        val id = call.getString("id")
        val t = synchronized(faixas) { faixas[id] } ?: return call.reject("não carregado")
        try {
            if (t.playState != AudioTrack.PLAYSTATE_STOPPED) t.stop()
            t.reloadStaticData()
            t.play()
            call.resolve()
        } catch (e: Exception) {
            call.reject(e.message ?: "erro")
        }
    }

    override fun handleOnDestroy() {
        acordado?.release()
        acordado = null
        synchronized(faixas) {
            faixas.values.forEach { it.release() }
            faixas.clear()
        }
    }
}
