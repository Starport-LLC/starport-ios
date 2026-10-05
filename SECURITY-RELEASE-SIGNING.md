# SECURITY — Release Signing Key

Status: **active** · Created 2026-10-05 (Milestone 5)

## Where the secrets live (NOT in this repo)

| Secret | Path |
|---|---|
| Release keystore (PKCS12, RSA-4096) | `/root/starport-keys/starport-release.keystore` (`chmod 600`) |
| Credentials (store + key password) | `/root/starport-keys/keystore.properties` (`chmod 600`) |

`.gitignore` blocks `*.keystore`, `*.jks`, `keystore.properties`, `starport-keys/`.
Nothing secret is tracked in git (`git ls-files` is clean of them).

## Identity
- Alias `starport-release`, app id `io.starport.mobile`
- Certificate SHA-256: `8D:E8:FE:5F:99:DF:4E:79:5C:B2:CB:BA:ED:4A:61:B2:48:B2:6D:D5:25:86:60:1B:E2:57:53:E4:AF:86:CD:81`
- Valid 2026-10-05 → 2054-02-20
- Password: generate with `openssl rand -base64 24`; retrievable via `cat /root/starport-keys/keystore.properties`

## Rules
1. **Never commit** the keystore or `keystore.properties`.
2. **Back up both files now** (encrypted, off-host). Losing them = permanent
   inability to update the published app under this applicationId.
3. Never email / paste / chat the password. Share the *path*, not the value.
4. CI: point `$STARPORT_KEYSTORE_PROPS` at an equivalent properties file from the
   CI secret store; do not check it in.
5. Rotate only if compromised — Android does not allow key rotation for a
   published app without Play App Signing.

See [RELEASE.md](./RELEASE.md) §3 and §6 for build + verification detail.
