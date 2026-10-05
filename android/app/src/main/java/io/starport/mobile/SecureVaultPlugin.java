package io.starport.mobile;

import android.content.SharedPreferences;

import androidx.security.crypto.EncryptedSharedPreferences;
import androidx.security.crypto.MasterKey;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONException;

import java.util.Map;
import java.util.Set;

/**
 * SecureVault — Android Keystore-backed key/value store for the Starport wallet.
 *
 * This is the SECOND layer of encryption at rest (defense-in-depth). The wallet
 * vault is ALREADY encrypted at the application layer with the user's password
 * (PBKDF2-SHA256 600k + AES-GCM, see vault.ts). Without this plugin that sealed
 * blob is persisted by @capacitor/preferences into a PLAIN SharedPreferences XML
 * — so an attacker who dumps app-private storage sees the (password-sealed) vault
 * and can attack it offline. This plugin closes that gap:
 *
 *   EncryptedSharedPreferences
 *     + MasterKey (AES-256-GCM) whose key material lives in the Android Keystore
 *       (hardware-backed / StrongBox when the device provides it; TEE otherwise).
 *
 * Key scheme (matching the androidx.security defaults, chosen explicitly here):
 *   - PrefKeyEncryptionScheme.AES256_SIV  — deterministic, encrypts pref *names*
 *   - PrefValueEncryptionScheme.AES256_GCM — encrypts pref *values*
 *   - MasterKey.KeyScheme.AES256_GCM      — the wrapping key, generated in and
 *                                            never leaving the Android Keystore
 *
 * The MasterKey is stored under the alias "__androidx_security_master_key__"
 * (MasterKey.DEFAULT_MASTER_KEY_ALIAS) and the encrypted prefs file is
 * "starport_secure_vault". The on-disk XML contains ONLY ciphertext + IVs +
 * SIV'd keys; the AES key itself is not on disk — it is in the Keystore, so it
 * cannot be extracted even with root on a non-compromised device.
 *
 * The JS surface mirrors @capacitor/preferences (get/set/remove/clear/keys) so
 * scripts/shim.js can route sensitive keys here with no change to wallet code.
 */
@CapacitorPlugin(name = "SecureVault")
public class SecureVaultPlugin extends Plugin {

    /** Separate file from @capacitor/preferences' "CapacitorStorage" — never mixed. */
    private static final String FILE_NAME = "starport_secure_vault";

    private SharedPreferences prefs;

    /**
     * Lazy, synchronized init. Plugin methods run on Capacitor's dedicated
     * "CapacitorPlugins" HandlerThread (not the UI thread), and the lock guards
     * against a second concurrent first-call creating the Keystore key twice.
     * EncryptedSharedPreferences.create() hits the Keystore + disk, so it must
     * NOT be constructed on the main thread.
     */
    private synchronized SharedPreferences store() throws Exception {
        if (prefs == null) {
            MasterKey masterKey = new MasterKey.Builder(getContext(), MasterKey.DEFAULT_MASTER_KEY_ALIAS)
                    .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
                    .build();

            prefs = EncryptedSharedPreferences.create(
                    getContext(),
                    FILE_NAME,
                    masterKey,
                    EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
                    EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM);
        }
        return prefs;
    }

    @PluginMethod
    public void get(PluginCall call) {
        String key = call.getString("key");
        if (key == null) {
            call.reject("Must provide key");
            return;
        }
        try {
            String value = store().getString(key, null);
            JSObject ret = new JSObject();
            ret.put("value", value == null ? JSObject.NULL : value);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("SecureVault get failed: " + e.getMessage(), e);
        }
    }

    @PluginMethod
    public void set(PluginCall call) {
        String key = call.getString("key");
        if (key == null) {
            call.reject("Must provide key");
            return;
        }
        String value = call.getString("value");
        if (value == null) {
            call.reject("Must provide value");
            return;
        }
        try {
            store().edit().putString(key, value).apply();
            call.resolve();
        } catch (Exception e) {
            call.reject("SecureVault set failed: " + e.getMessage(), e);
        }
    }

    @PluginMethod
    public void remove(PluginCall call) {
        String key = call.getString("key");
        if (key == null) {
            call.reject("Must provide key");
            return;
        }
        try {
            store().edit().remove(key).apply();
            call.resolve();
        } catch (Exception e) {
            call.reject("SecureVault remove failed: " + e.getMessage(), e);
        }
    }

    @PluginMethod
    public void keys(PluginCall call) {
        try {
            Set<String> keySet = store().getAll().keySet();
            String[] keys = keySet.toArray(new String[0]);
            JSObject ret = new JSObject();
            ret.put("keys", new JSArray(keys));
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("SecureVault keys failed: " + e.getMessage(), e);
        }
    }

    @PluginMethod
    public void clear(PluginCall call) {
        try {
            Map<String, ?> all = store().getAll();
            SharedPreferences.Editor editor = store().edit();
            for (String k : all.keySet()) {
                editor.remove(k);
            }
            editor.apply();
            call.resolve();
        } catch (Exception e) {
            call.reject("SecureVault clear failed: " + e.getMessage(), e);
        }
    }

    /** Small helper for the JS side / diagnostics: is the backend initialised? */
    @PluginMethod
    public void isAvailable(PluginCall call) {
        try {
            store();
            JSObject ret = new JSObject();
            ret.put("available", true);
            call.resolve(ret);
        } catch (Exception e) {
            JSObject ret = new JSObject();
            ret.put("available", false);
            ret.put("error", String.valueOf(e.getMessage()));
            call.resolve(ret);
        }
    }
}
