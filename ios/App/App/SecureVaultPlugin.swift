//
//  SecureVaultPlugin.swift
//  App
//
//  iOS port of the Starport SecureVault Capacitor plugin (see the Android
//  counterpart at android/app/src/main/java/io/starport/mobile/SecureVaultPlugin.java).
//
//  The JS bridge (scripts/shim.js + scripts/security.js) talks to this plugin
//  by the name "SecureVault" (jsName below), so the exact same web layer runs
//  unchanged on iOS. The plugin exposes two groups of functionality:
//
//    1. A key/value store backed by the iOS Keychain (the iOS equivalent of
//       Android's EncryptedSharedPreferences). Sensitive wallet keys (the sealed
//       vault blob, account registry, passphrase blob, API keys) are written
//       here by shim.js and are therefore encrypted at rest by the OS.
//
//    2. Biometric unlock via LocalAuthentication + Keychain access control.
//       The vault PASSWORD is stored as a Keychain item protected by
//       `.biometryCurrentSet` access control — every read requires a fresh
//       Face ID / Touch ID prompt, and the item is automatically invalidated if
//       the user's biometric enrollment changes (mirroring Android's
//       "invalidated-by-biometric-enrollment" Keystore key). The plain-text
//       password always remains a fallback, so a missing/failed biometric never
//       locks the user out.
//
//  Also present (matching the Android surface so the web layer never errors):
//  setScreenshotsAllowed, clearClipboardAfter, getDeviceIntegrity, getAppVersion,
//  and appBackground / appForeground lifecycle events (via NotificationCenter).

import Capacitor
import LocalAuthentication
import Security
import UIKit

@objc(StarportBiometricsPlugin)
public class StarportBiometricsPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "StarportBiometricsPlugin"
    public let jsName = "SecureVault"
    public let pluginMethods: [CAPPluginMethod] = [
        // key/value store (same JS shape as @capacitor/preferences)
        CAPPluginMethod(name: "get", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "set", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "remove", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "keys", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "clear", returnType: CAPPluginReturnPromise),
        // biometric
        CAPPluginMethod(name: "isAvailable", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "canAuthenticate", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "authenticate", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "enrollBiometric", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "biometricUnlock", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "disableBiometric", returnType: CAPPluginReturnPromise),
        // security controls
        CAPPluginMethod(name: "setScreenshotsAllowed", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "clearClipboardAfter", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getDeviceIntegrity", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getAppVersion", returnType: CAPPluginReturnPromise)
    ]

    // ------------------------------------------------------------------
    // Keychain namespaces
    // ------------------------------------------------------------------
    private static let kvService = "io.starport.mobile.securevault"   // key/value store
    private static let bioService = "io.starport.mobile.biowrap"      // biometric password wrap
    private static let bioPasswordAccount = "password"                // biometry-protected password item
    private static let bioEnabledAccount = "enabled"                  // "1" when enrolled (no access control)

    private var backgroundedAt: TimeInterval = 0

    // ------------------------------------------------------------------
    // Lifecycle events → JS (auto-lock)
    // ------------------------------------------------------------------
    public override func load() {
        super.load()
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(appDidEnterBackground),
            name: UIApplication.didEnterBackgroundNotification,
            object: nil
        )
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(appWillEnterForeground),
            name: UIApplication.willEnterForegroundNotification,
            object: nil
        )
    }

    deinit {
        NotificationCenter.default.removeObserver(self)
    }

    @objc private func appDidEnterBackground() {
        backgroundedAt = Date().timeIntervalSince1970
        notifyListeners("appBackground", data: [:])
    }

    @objc private func appWillEnterForeground() {
        let awayMs = backgroundedAt > 0 ? (Date().timeIntervalSince1970 - backgroundedAt) * 1000 : 0
        backgroundedAt = 0
        notifyListeners("appForeground", data: ["backgroundedMs": awayMs])
    }

    // ==================================================================
    // key/value store (Keychain-backed)
    // ==================================================================

    @objc func get(_ call: CAPPluginCall) {
        guard let key = call.getString("key") else {
            call.reject("Must provide key")
            return
        }
        let (status, data) = keychainRead(service: Self.kvService, account: key)
        if status == errSecSuccess, let data = data, let value = String(data: data, encoding: .utf8) {
            call.resolve(["value": value])
        } else {
            call.resolve(["value": NSNull()])
        }
    }

    @objc func set(_ call: CAPPluginCall) {
        guard let key = call.getString("key") else {
            call.reject("Must provide key")
            return
        }
        let value = call.getString("value", "")
        keychainSet(service: Self.kvService, account: key, data: Data(value.utf8))
        call.resolve()
    }

    @objc func remove(_ call: CAPPluginCall) {
        guard let key = call.getString("key") else {
            call.reject("Must provide key")
            return
        }
        _ = keychainDelete(service: Self.kvService, account: key)
        call.resolve()
    }

    @objc func keys(_ call: CAPPluginCall) {
        call.resolve(["keys": keychainKeys(service: Self.kvService)])
    }

    @objc func clear(_ call: CAPPluginCall) {
        _ = keychainClear(service: Self.kvService)
        call.resolve()
    }

    // ==================================================================
    // Biometric
    // ==================================================================

    /// Whether a biometric (Face ID / Touch ID) is present AND usable right now.
    @objc func isAvailable(_ call: CAPPluginCall) {
        let context = LAContext()
        var error: NSError?
        let available = context.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: &error)
        call.resolve([
            "available": available,
            "biometry": biometryString(context.biometryType)
        ])
    }

    /// Report availability WITHOUT prompting — used by security.js to decide
    /// whether to offer the "unlock with biometrics" button. Mirrors Android's
    /// canAuthenticate() return shape.
    @objc func canAuthenticate(_ call: CAPPluginCall) {
        let context = LAContext()
        var error: NSError?
        let available = context.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: &error)
        // Passcode (or biometric) available as a fallback — iOS has no direct
        // "device credential" concept beyond `.deviceOwnerAuthentication`.
        let deviceCredentialAvailable = context.canEvaluatePolicy(.deviceOwnerAuthentication, error: nil)

        var status: Int
        var statusName: String
        if available {
            status = 0
            statusName = "SUCCESS"
        } else if let error = error {
            status = error.code
            statusName = statusNameForLAError(error.code)
        } else {
            status = -1
            statusName = "UNKNOWN"
        }

        call.resolve([
            "available": available,
            "status": status,
            "statusName": statusName,
            "deviceCredentialAvailable": deviceCredentialAvailable,
            "enabled": bioEnabled()
        ])
    }

    /// Generic biometric gate (not crypto-bound). Fresh LAContext per call.
    /// Resolves { ok: Bool, error?: String } and never rejects on cancel.
    @objc func authenticate(_ call: CAPPluginCall) {
        let reason = call.getString("reason", "Unlock Starport")
        let context = LAContext()
        context.evaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, localizedReason: reason) { success, error in
            if success {
                call.resolve(["ok": true])
            } else {
                call.resolve([
                    "ok": false,
                    "error": self.authErrorString(error)
                ])
            }
        }
    }

    /// Enroll biometric unlock: store the vault password as a Keychain item
    /// gated by `.biometryCurrentSet`. The user must pass a biometric prompt to
    /// authorise the store. Resolves { ok: Bool, code?, message? }.
    @objc func enrollBiometric(_ call: CAPPluginCall) {
        guard let password = call.getString("password"), !password.isEmpty else {
            call.reject("Must provide password")
            return
        }
        let context = LAContext()
        var error: NSError?
        guard context.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: &error) else {
            call.resolve(["ok": false, "code": "NO_BIOMETRIC"])
            return
        }
        guard let accessControl = biometricAccessControl() else {
            call.resolve(["ok": false, "code": "ERROR", "message": "Could not create Keychain access control"])
            return
        }

        // Remove any prior enrollment so re-enrolling always re-binds cleanly.
        _ = keychainDelete(service: Self.bioService, account: Self.bioPasswordAccount)

        let data = Data(password.utf8)
        var query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: Self.bioService,
            kSecAttrAccount as String: Self.bioPasswordAccount,
            kSecValueData as String: data,
            kSecAttrAccessControl as String: accessControl,
            kSecUseOperationPrompt as String: "Enable Face ID unlock"
        ]

        // SecItemAdd blocks while the system shows the Face ID prompt — run it
        // off the main thread so the UI stays responsive.
        DispatchQueue.global(qos: .userInitiated).async {
            let status = SecItemAdd(query as CFDictionary, nil)
            if status == errSecSuccess {
                self.keychainSet(service: Self.bioService, account: Self.bioEnabledAccount, data: Data("1".utf8))
                call.resolve(["ok": true])
            } else {
                let code = status == errSecUserCanceled ? "USER_CANCELED" : "WRAP_FAILED"
                call.resolve([
                    "ok": false,
                    "code": code,
                    "message": SecCopyErrorMessageString(status, nil) as String? ?? "SecItemAdd failed"
                ])
            }
        }
    }

    /// Unlock with biometrics: read the stored password (the Keychain triggers
    /// the Face ID prompt). Never rejects on cancel.
    @objc func biometricUnlock(_ call: CAPPluginCall) {
        guard bioEnabled() else {
            call.resolve(["ok": false, "code": "NOT_ENROLLED"])
            return
        }

        // Pre-check (does not prompt) to distinguish lockout from a changed
        // enrollment, mirroring Android's key-invalidation handling.
        let context = LAContext()
        var error: NSError?
        if !context.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: &error) {
            if let error = error, error.code == LAError.biometryLockout.rawValue {
                call.resolve(["ok": false, "code": "LOCKOUT", "message": error.localizedDescription])
                return
            }
            // Biometry gone / enrollment changed: the stored item is unusable.
            wipeBiometric()
            call.resolve(["ok": false, "code": "KEY_INVALIDATED", "message": error?.localizedDescription ?? "biometry unavailable"])
            return
        }

        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: Self.bioService,
            kSecAttrAccount as String: Self.bioPasswordAccount,
            kSecReturnData as String: true,
            kSecMatchLimit as String: kSecMatchLimitOne,
            kSecUseOperationPrompt as String: "Unlock Starport"
        ]

        DispatchQueue.global(qos: .userInitiated).async {
            var result: AnyObject?
            let status = SecItemCopyMatching(query as CFDictionary, &result)
            if status == errSecSuccess, let data = result as? Data, let password = String(data: data, encoding: .utf8) {
                call.resolve(["ok": true, "password": password])
                return
            }
            switch status {
            case errSecUserCanceled:
                call.resolve(["ok": false, "code": "USER_CANCELED"])
            case errSecItemNotFound:
                call.resolve(["ok": false, "code": "NO_KEY"])
            case errSecAuthFailed:
                // The item was invalidated by an enrollment change despite the
                // pre-check passing. Forget it and route to the password path.
                self.wipeBiometric()
                call.resolve(["ok": false, "code": "KEY_INVALIDATED"])
            default:
                call.resolve([
                    "ok": false,
                    "code": "ERROR",
                    "message": SecCopyErrorMessageString(status, nil) as String? ?? "SecItemCopyMatching failed"
                ])
            }
        }
    }

    /// Disable biometric unlock: forget the stored password.
    @objc func disableBiometric(_ call: CAPPluginCall) {
        wipeBiometric()
        call.resolve()
    }

    // ---- biometric helpers --------------------------------------------

    private func bioEnabled() -> Bool {
        let (status, data) = keychainRead(service: Self.bioService, account: Self.bioEnabledAccount)
        guard status == errSecSuccess, let data = data, let s = String(data: data, encoding: .utf8) else {
            return false
        }
        return s == "1"
    }

    private func wipeBiometric() {
        _ = keychainDelete(service: Self.bioService, account: Self.bioPasswordAccount)
        _ = keychainDelete(service: Self.bioService, account: Self.bioEnabledAccount)
    }

    private func biometricAccessControl() -> SecAccessControl? {
        SecAccessControlCreateWithFlags(
            kCFAllocatorDefault,
            kSecAttrAccessibleWhenUnlockedThisDeviceOnly,
            .biometryCurrentSet,
            nil
        )
    }

    private func biometryString(_ type: LABiometryType) -> String {
        switch type {
        case .faceID: return "face"
        case .touchID: return "fingerprint"
        case .none: return "none"
        @unknown default: return "none"
        }
    }

    private func statusNameForLAError(_ code: Int) -> String {
        switch code {
        case LAError.biometryNotEnrolled.rawValue: return "NONE_ENROLLED"
        case LAError.biometryNotAvailable.rawValue: return "NO_HARDWARE"
        case LAError.biometryLockout.rawValue: return "LOCKOUT"
        case LAError.passcodeNotSet.rawValue: return "NO_DEVICE_CREDENTIAL"
        default: return "UNSUPPORTED"
        }
    }

    private func authErrorString(_ error: Error?) -> String {
        guard let error = error else { return "failed" }
        let code = (error as NSError).code
        switch code {
        case LAError.userCancel.rawValue, LAError.systemCancel.rawValue, LAError.appCancel.rawValue:
            return "userCancel"
        case LAError.biometryLockout.rawValue:
            return "lockout"
        case LAError.biometryNotAvailable.rawValue,
             LAError.biometryNotEnrolled.rawValue,
             LAError.passcodeNotSet.rawValue:
            return "notAvailable"
        default:
            // Includes LAError.authenticationFailed (-1). Note: LAError.userFallback
            // also uses -1 on iOS, so the two are indistinguishable by code alone.
            return "failed"
        }
    }

    // ---- Keychain primitives ------------------------------------------

    private func keychainRead(service: String, account: String) -> (OSStatus, Data?) {
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: service,
            kSecAttrAccount as String: account,
            kSecReturnData as String: true,
            kSecMatchLimit as String: kSecMatchLimitOne
        ]
        var result: AnyObject?
        let status = SecItemCopyMatching(query as CFDictionary, &result)
        return (status, result as? Data)
    }

    private func keychainSet(service: String, account: String, data: Data) {
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: service,
            kSecAttrAccount as String: account
        ]
        let attributes: [String: Any] = [kSecValueData as String: data]
        let updateStatus = SecItemUpdate(query as CFDictionary, attributes as CFDictionary)
        if updateStatus == errSecItemNotFound {
            var addQuery = query
            addQuery[kSecValueData as String] = data
            _ = SecItemAdd(addQuery as CFDictionary, nil)
        }
    }

    private func keychainDelete(service: String, account: String) -> OSStatus {
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: service,
            kSecAttrAccount as String: account
        ]
        return SecItemDelete(query as CFDictionary)
    }

    private func keychainKeys(service: String) -> [String] {
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: service,
            kSecReturnAttributes as String: true,
            kSecMatchLimit as String: kSecMatchLimitAll
        ]
        var result: AnyObject?
        let status = SecItemCopyMatching(query as CFDictionary, &result)
        guard status == errSecSuccess, let items = result as? [[String: Any]] else { return [] }
        return items.compactMap { $0[kSecAttrAccount as String] as? String }
    }

    private func keychainClear(service: String) -> OSStatus {
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: service
        ]
        return SecItemDelete(query as CFDictionary)
    }

    // ==================================================================
    // Security controls (kept so the web layer never errors on iOS)
    // ==================================================================

    /// iOS has no direct FLAG_SECURE equivalent; accepted for parity and
    /// returns the requested state. Screen-capture blocking on iOS would use a
    /// separate mechanism (e.g. UIScreen.isCaptured detection) and is out of
    /// scope for this plugin.
    @objc func setScreenshotsAllowed(_ call: CAPPluginCall) {
        let allow = call.getBool("allow", false)
        call.resolve(["allowed": allow])
    }

    /// Clear the system pasteboard after {ms}. iOS requires main-thread access.
    /// Unlike Android, we do not read the pasteboard to compare `match` (reading
    /// it would flash the iOS "pasted from" privacy banner), so the clear is
    /// unconditional after the delay.
    @objc func clearClipboardAfter(_ call: CAPPluginCall) {
        let ms = Int(call.getDouble("ms", 45000))
        DispatchQueue.main.asyncAfter(deadline: .now() + .milliseconds(ms)) {
            UIPasteboard.general.string = ""
            self.notifyListeners("clipboardCleared", data: ["matched": true, "cleared": true])
        }
        call.resolve()
    }

    /// Honest iOS report: there is no root/emulator detection to perform here
    /// (jailbreak detection is both unreliable and App Store-hostile). Returns
    /// clean values so the one-time warning is never shown.
    @objc func getDeviceIntegrity(_ call: CAPPluginCall) {
        call.resolve([
            "rooted": false,
            "emulator": false,
            "reasons": [String](),
            "emulatorReasons": [String]()
        ])
    }

    /// Installed version (MARKETING_VERSION), used by the "Wallet updates" screen.
    @objc func getAppVersion(_ call: CAPPluginCall) {
        let version = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "0.0.0"
        call.resolve(["version": version])
    }
}
