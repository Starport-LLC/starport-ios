package io.starport.mobile;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Register the Keystore-backed SecureVault plugin BEFORE super.onCreate(),
        // as required by Capacitor so the plugin is present on the bridge it builds.
        registerPlugin(SecureVaultPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
