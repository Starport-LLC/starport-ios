# iOS / TestFlight Setup

Once your Apple Developer account activates, this is the exact sequence to get
the iOS build shipping to TestFlight via the `.github/workflows/ios-testflight.yml`
workflow. Everything here is done on a Mac (or with `openssl` on any machine) —
**you do not build iOS on the repo box**; the macOS runner does the compile.

> **Bundle ID note:** this app's iOS bundle id is **`io.starport.mobile`** —
> the same id the Android app already ships under (`android/app/build.gradle`
> `applicationId` + `capacitor.config.json` `appId`). Use `io.starport.mobile`
> everywhere below. (An earlier draft mentioned `com.starport.mobile`, but the
> Android app is actually `io.starport.mobile`, so iOS must match it for a
> consistent brand/wallet identity.)

---

## 0. Prerequisites

- An **enrolled** Apple Developer Program account (individual or organization).
- The `TEAM_ID`: App Store Connect → Membership → **Team ID** (10 chars, e.g. `ABCD1234EF`).

---

## 1. Create the App Store Connect app record

1. Go to **App Store Connect → My Apps → + (New App)**.
2. **Platform:** iOS
3. **Name:** `Starport`
4. **Primary Language:** English (U.S.)
5. **Bundle ID:** pick `io.starport.mobile` (register it in step 2 if not listed)
6. **SKU:** `starport-mobile-ios` (any unique string, e.g. `starport0001`)
7. Click **Create**.

## 2. Register the App ID

1. Go to **Apple Developer → Certificates, Identifiers & Profiles → Identifiers → +**.
2. **App IDs** → type **App** → continue.
3. **Description:** `Starport`
4. **Bundle ID:** `Explicit` → `io.starport.mobile`
5. **Capabilities:** none required for v1 (no push, no camera, no background modes).
6. Register.

---

## 3. Generate the distribution certificate + `.p12`

Apple hands you a `.cer`; the `.p12` is that cert wrapped with your private key.

```bash
# 3a. Generate a private key + Certificate Signing Request (CSR)
openssl genrsa -out starport_distribution.key 2048
openssl req -new -key starport_distribution.key -out starport_distribution.csr \
  -subj "/emailAddress=you@example.com/CN=Starport Distribution/C=US"

# 3b. Apple Developer → Certificates, Identifiers & Profiles → Certificates → +
#     → "Apple Distribution" → Continue → upload starport_distribution.csr → Download.
#     Save the downloaded file as distribution.cer

# 3c. Wrap the cert + key into a .p12
openssl x509 -inform DER -in distribution.cer -out distribution.pem
openssl pkcs12 -export -legacy \
  -inkey starport_distribution.key -in distribution.pem \
  -out starport_distribution.p12 -name "Starport Distribution" \
  -passout pass:REPLACE_WITH_A_STRONG_PASSWORD

# 3d. Base64-encode it for the GitHub secret
base64 -i starport_distribution.p12 | tr -d '\n'    # macOS
#   (Linux:  base64 -w0 starport_distribution.p12)
```

> If `openssl pkcs12 -export -legacy` errors ("unknown option -legacy"), drop the
> `-legacy` flag — it's only needed on OpenSSL 3.x to emit the older PBE that
> some keychain tools expect.

The password you used in `-passout` becomes `P12_PASSWORD`.

---

## 4. Create the App Store distribution provisioning profile

1. **Certificates, Identifiers & Profiles → Profiles → +**.
2. **Distribution → App Store Connect** → Continue.
3. **App ID:** `io.starport.mobile`.
4. **Certificate:** the `Starport Distribution` certificate from step 3.
5. Name it `Starport AppStore Distribution` → **Download** → save as `Starport.mobileprovision`.

```bash
# Base64-encode it for the GitHub secret
base64 -i Starport.mobileprovision | tr -d '\n'   # macOS
#   (Linux:  base64 -w0 Starport.mobileprovision)
```

---

## 5. Create an App Store Connect API key (for the upload step)

1. **App Store Connect → Users and Access → Integrations → App Store Connect API → +**.
2. **Name:** `CI TestFlight Upload`
3. **Access:** `App Manager` (minimum to upload builds).
4. Click **Generate** and **download the `.p8` file** (you can only download it once — save it).

Record three values:
- **Key ID** (e.g. `ABC1234567`) → `APPSTORE_API_KEY_ID`
- **Issuer ID** (a UUID on the same page) → `APPSTORE_API_ISSUER_ID`
- The **entire contents** of `AuthKey_<KEY_ID>.p8` → `APPSTORE_API_KEY_P8`

```bash
# Grab the .p8 contents as a single line for the secret
cat AuthKey_*.p8
```

---

## 6. (Optional) Apple ID + app-specific password

Only needed if you skip the API key and use the legacy `altool -u/-p` path.

1. **appleid.apple.com → Sign-In and Security → App-Specific Passwords → +**.
2. Label it `CI TestFlight` and copy the generated password.

- Apple ID email → `APPLE_ID`
- Generated password → `APP_SPECIFIC_PASSWORD`

---

## 7. Add the values to GitHub secrets

**GitHub → repo `x1scroll-io/starport-mobile` → Settings → Secrets and variables → Actions → New repository secret.**

| Secret | Value |
|---|---|
| `BUILD_CERTIFICATE_BASE64` | step 3d base64 output |
| `P12_PASSWORD` | the `-passout` password from step 3c |
| `PROVISIONING_PROFILE_BASE64` | step 4 base64 output |
| `TEAM_ID` | Team ID from section 0 |
| `BUNDLE_ID` | `io.starport.mobile` |
| `APPSTORE_API_KEY_ID` | Key ID from step 5 |
| `APPSTORE_API_ISSUER_ID` | Issuer ID from step 5 |
| `APPSTORE_API_KEY_P8` | `.p8` contents from step 5 |
| *(optional)* `APPLE_ID` | Apple ID email |
| *(optional)* `APP_SPECIFIC_PASSWORD` | app-specific password |

---

## 8. Kick off a build

- Push a tag `ios-v0.6.7` → `git push origin ios-v0.6.7`, **or**
- **Actions → ios-testflight → Run workflow**.

The job: `npm ci` → `npx cap sync ios` → import cert + profile → `xcodebuild archive`
→ export IPA (method `app-store-connect`) → upload to TestFlight via `altool`.

First build takes ~10–20 min (SPM resolves `capacitor-swift-pm` from GitHub on the
runner). After it succeeds, the build appears in **TestFlight** within a few
minutes; add internal testers and install the beta from the TestFlight app.
