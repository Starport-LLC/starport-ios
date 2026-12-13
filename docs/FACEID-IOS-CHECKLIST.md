# Face ID unlock — iOS (Capacitor `SecureVault` port)

**Status:** native bridge implemented, **NOT compiled** (no macOS host on the repo
box). This is a read-by-eye port of the Android `SecureVaultPlugin` to Swift,
following the standard Capacitor 8 Swift plugin pattern. The actual compile
happens on the macOS CI runner (`ios-testflight` / Codemagic).

## What changed

| File | Change |
|---|---|
| `ios/App/App/SecureVaultPlugin.swift` | **new** — the native plugin (class `StarportBiometricsPlugin`, JS name `SecureVault`) |
| `ios/App/App.xcodeproj/project.pbxproj` | register the Swift file in the App target's Sources phase |
| `ios/App/App/Info.plist` | `NSFaceIDUsageDescription` = `"Unlock Starport with Face ID."` |
| version | `MARKETING_VERSION` 0.7.8 → **0.7.9**, `CURRENT_PROJECT_VERSION` 61 → **62** |

No web-layer change is required: `scripts/shim.js` and `scripts/security.js`
already call the plugin by the name `SecureVault`, so the `jsName = "SecureVault"`
registration makes the existing JS work unchanged.

## Plugin API (JS name: `SecureVault`)

Key/value store (Keychain-backed, mirrors `@capacitor/preferences` shapes):

- `get({ key })` → `{ value: String | null }`
- `set({ key, value })` → `{}`
- `remove({ key })` → `{}`
- `keys()` → `{ keys: [String] }`
- `clear()` → `{}`

Biometric (LocalAuthentication + Keychain access control):

- `isAvailable()` → `{ available: Bool, biometry: "face" | "fingerprint" | "none" }`
- `canAuthenticate()` → `{ available, status, statusName, deviceCredentialAvailable, enabled }`
- `authenticate({ reason })` → `{ ok: Bool, error?: "userCancel" | "userFallback" | "lockout" | "notAvailable" | "failed" }`
- `enrollBiometric({ password })` → `{ ok: Bool, code?, message? }`
- `biometricUnlock()` → `{ ok: Bool, password?, code?, message? }`
- `disableBiometric()` → `{}`

Security-control parity (so the web layer never errors):

- `setScreenshotsAllowed({ allow })` → `{ allowed }` (iOS has no FLAG_SECURE equivalent — no-op)
- `clearClipboardAfter({ ms, match })` → `{}` + `clipboardCleared` event (clears `UIPasteboard`; `match` is ignored)
- `getDeviceIntegrity()` → `{ rooted:false, emulator:false, reasons:[], emulatorReasons:[] }` (honest iOS stub)
- `getAppVersion()` → `{ version }` (reads `CFBundleShortVersionString`)
- `appBackground` / `appForeground` events (via `NotificationCenter`, drives auto-lock)

## Design notes

- **Key/value store** uses the iOS **Keychain** (`kSecClassGenericPassword`,
  service `io.starport.mobile.securevault`) — the iOS equivalent of Android's
  `EncryptedSharedPreferences`. Sensitive wallet keys are encrypted at rest by the OS.
- **Biometric wrap** stores the vault password as a Keychain item with
  **`.biometryCurrentSet`** access control (service `io.starport.mobile.biowrap`,
  account `password`). Every read triggers a fresh Face ID / Touch ID prompt, and
  the item is automatically invalidated if the user's biometric enrollment changes
  (mirrors Android's `setInvalidatedByBiometricEnrollment(true)`). A separate
  `enabled` flag item (account `enabled`) lets `canAuthenticate()` report state
  without prompting.
- **Never locks the user out**: the password path is always present; a failed /
  missing / invalidated biometric just falls back to it.

## What the owner must do (nothing for a plain build)

- **No signing capability or entitlements are required** for Face ID — `LocalAuthentication`
  and the Keychain need only the `NSFaceIDUsageDescription` string (already present).
  Face ID does NOT require an App ID capability; Touch ID/Face ID use is not a
  "capability" toggle. No `Package.swift` target was added — the plugin lives in
  the App target alongside `AppDelegate.swift`, so `npx cap sync ios` will not
  wipe it (sync only regenerates `CapApp-SPM/Package.swift`).
- **Provisioning profile**: the existing App Store / TestFlight profile for
  `io.starport.mobile` already covers Face ID (no capability change needed).

## Compile-only checklist (run on a Mac)

Because there is no macOS host here, the Swift was written to standard Capacitor 8
patterns and read for correctness but **not compiled**. Confirm these on the macOS
runner (or `xcodebuild` locally):

1. `cd ios/App && xcodebuild -list -project App.xcodeproj` — the `App` target must
   list `SecureVaultPlugin.swift` (it should, via the pbxproj Sources entry).
2. `npx cap sync ios` — must NOT delete or error on the plugin file (it lives in
   the App target, not the managed `CapApp-SPM` package).
3. `xcodebuild ... archive` (the existing `ios-testflight` workflow) — watch for:
   - `@unknown default` in the `LABiometryType` switch (needs Xcode 12+; runner is fine).
   - `LAError.userCancel/.userFallback/.biometryLockout` raw-value references (available iOS 8+).
   - `SecAccessControlCreateFlags.biometryCurrentSet` (iOS 11.3+; deployment target is 15.0).
   - `notifyListeners(_:data:)` signature (standard `CAPPlugin` API).
   - `kSecUseOperationPrompt` on `SecItemAdd`/`SecItemCopyMatching` (available iOS 8+).
4. **Runtime (device only, not simulator for Face ID)** — enroll then unlock with
   Face ID; verify a cancelled prompt, an invalidated-enrollment re-enable path,
   and that the password still unlocks after all failures.

## Verified vs unverified

- **Verified (by reading, no compiler):** Capacitor 8 Swift plugin shape
  (`CAPBridgedPlugin` with `identifier`/`jsName`/`pluginMethods`, confirmed against
  the published `@capacitor/preferences` Swift source); LocalAuthentication and
  Security framework call signatures; pbxproj/Info.plist edits.
- **Unverified (needs a Mac + device):** actual compilation, SPM resolution on the
  runner, Face ID prompt behavior on hardware, and the auto-lock lifecycle events.
