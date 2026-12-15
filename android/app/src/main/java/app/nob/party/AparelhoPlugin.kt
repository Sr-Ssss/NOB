package app.nob.party

import android.app.UiModeManager
import android.content.Context
import android.content.pm.PackageManager
import android.content.res.Configuration
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin

/** O que é este aparelho (15/12): numa Android TV / Google TV / Fire TV a app abre logo como TV (`src/core/aparelhoTv.ts`). */
@CapacitorPlugin(name = "Aparelho")
class AparelhoPlugin : Plugin() {
    @PluginMethod
    fun ehTv(call: PluginCall) {
        val ui = context.getSystemService(Context.UI_MODE_SERVICE) as? UiModeManager
        val pm = context.packageManager
        val tv = ui?.currentModeType == Configuration.UI_MODE_TYPE_TELEVISION ||
            pm.hasSystemFeature(PackageManager.FEATURE_LEANBACK) ||
            pm.hasSystemFeature("amazon.hardware.fire_tv")
        val r = JSObject()
        r.put("tv", tv)
        call.resolve(r)
    }
}
