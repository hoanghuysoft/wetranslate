package expo.modules.processtext

import android.app.Activity
import android.content.Intent
import android.os.Bundle
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ProcessTextModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ProcessText")

    // Emit event when text is received from PROCESS_TEXT intent
    Events("onProcessText")

    // Get the initial text from the intent that launched the app
    // This is called from JS when the app starts to check if launched via PROCESS_TEXT
    AsyncFunction("getInitialText") {
      val activity = appContext.currentActivity ?: return@AsyncFunction null
      val intent = activity.intent ?: return@AsyncFunction null

      if (intent.action == Intent.ACTION_PROCESS_TEXT) {
        val text = intent.getCharSequenceExtra(Intent.EXTRA_PROCESS_TEXT)?.toString()
        return@AsyncFunction text
      }
      return@AsyncFunction null
    }

    // Listen for new intent (when app is already running)
    OnNewIntent { intent ->
      if (intent.action == Intent.ACTION_PROCESS_TEXT) {
        val text = intent.getCharSequenceExtra(Intent.EXTRA_PROCESS_TEXT)?.toString()
        if (text != null) {
          sendEvent("onProcessText", mapOf("text" to text))
        }
      }
    }

    // Check and send initial text when the module is created
    OnCreate {
      val activity = appContext.currentActivity ?: return@OnCreate
      val intent = activity.intent ?: return@OnCreate

      if (intent.action == Intent.ACTION_PROCESS_TEXT) {
        val text = intent.getCharSequenceExtra(Intent.EXTRA_PROCESS_TEXT)?.toString()
        if (text != null) {
          sendEvent("onProcessText", mapOf("text" to text))
        }
      }
    }

    // Function to finish the activity (close the transparent overlay)
    Function("finishActivity") {
      appContext.currentActivity?.finish()
    }
  }
}
