package io.starport.mobile;

import android.os.Bundle;
import android.view.WindowManager;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Register the Keystore-backed SecureVault plugin BEFORE super.onCreate(),
        // as required by Capacitor so the plugin is present on the bridge it builds.
        registerPlugin(SecureVaultPlugin.class);
        registerPlugin(DappBrowserPlugin.class);
        super.onCreate(savedInstanceState);

        // FLAG_SECURE: block OS screenshots and screen recording for the whole app.
        // The wallet renders seed phrases, private keys and balances on screen; with
        // this flag set, the OS compositor refuses to capture them (screencap returns
        // black, screen recorders get a blank surface) and they are also hidden from
        // the recents/overview thumbnail. Enabled unconditionally — never gated
        // behind a setting that defaults to insecure.
        // Builds compiled with -PnoSecure=true skip FLAG_SECURE so a tester can
        // capture the screen. Production builds always set it.
        if (!BuildConfig.NO_SECURE) {
            getWindow().setFlags(
                    WindowManager.LayoutParams.FLAG_SECURE,
                    WindowManager.LayoutParams.FLAG_SECURE);
        }
    }

    @Override
    public void onStop() {
        super.onStop();
        // Push the background transition to JS so the security layer can arm its
        // short auto-lock grace timer.
        SecureVaultPlugin.notifyAppBackground();
    }

    @Override
    public void onStart() {
        super.onStart();
        // Deliver how long we were away; JS locks the vault if it exceeds the grace
        // period (backgrounding → lock after a short grace).
        SecureVaultPlugin.notifyAppForeground();
    }
}
