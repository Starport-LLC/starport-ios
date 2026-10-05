# =====================================================================
# Starport Android — R8 / ProGuard rules (release variant)
# =====================================================================
# The Java/Kotlin surface here is a THIN Capicitor shell. Most of the
# app lives in www/ (JS + WASM) and is untouched by R8. The rules
# below protect only what is reached reflectively at runtime:
#
#   1. Capacitor plugins + @PluginMethod dispatch (reflection over
#      annotated methods built by PluginHandle at runtime).
#   2. androidx.security:security-crypto -> Tink + protobuf (reflection
#      for key managers / proto parsers).
#   3. androidx.biometric (fragment/annotation lookups).
#   4. Cordova compatibility layer.
#   5. Our SecureVault plugin (Keystore + EncryptedSharedPreferences).
#
# IMPORTANT: Do NOT strip classes the Keystore / EncryptedSharedPreferences
# path reflects on — losing them breaks vault create/import/unlock at
# runtime, not at build time.
# =====================================================================

# Preserve line numbers for readable crash reports, keep annotations.
-keepattributes *Annotation*
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# ---------------- Capacitor core -------------------------------------
-keep class com.getcapacitor.** { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }
-keep class * extends com.getcapacitor.Plugin { *; }
-keepclassmembers class * extends com.getcapacitor.Plugin {
    @com.getcapacitor.PluginMethod <methods>;
}
-keepclassmembers class * {
    @com.getcapacitor.PluginMethod <methods>;
}
-keep @com.getcapacitor.annotation.Permission class * { *; }
-keep @com.getcapacitor.annotation.PermissionCallback class * { *; }
-keep @com.getcapacitor.annotation.ActivityCallback class * { *; }
-keepclassmembers class * {
    @com.getcapacitor.annotation.PermissionCallback <methods>;
    @com.getcapacitor.annotation.ActivityCallback <methods>;
}

# ---------------- Capacitor Cordova compat ---------------------------
-keep class com.getcapacitor.cordova.** { *; }
-keep class org.apache.cordova.** { *; }

# ---------------- Starport app + SecureVault plugin ------------------
# Directly referenced by MainActivity.registerPlugin(), but keep members
# too (PluginHandle reflectively resolves @PluginMethod on it).
-keep class io.starport.mobile.** { *; }

# ---------------- androidx.security:security-crypto / Tink -----------
-keep class androidx.security.crypto.** { *; }
-keep class com.google.crypto.tink.** { *; }
-keep class com.google.protobuf.** { *; }
# Tink registers key managers/proto serializers reflectively.
-keepclassmembers class * extends com.google.crypto.tink.shaded.protobuf.GeneratedMessageLite { *; }
-dontwarn com.google.crypto.tink.**
-dontwarn com.google.api.client.**

# ---------------- androidx.biometric --------------------------------
-keep class androidx.biometric.** { *; }
-keep class androidx.fragment.** { *; }

# ---------------- AndroidX / Kotlin sanity ---------------------------
-keepclassmembers class kotlin.Metadata { public <methods>; }
-dontwarn kotlin.**
-dontwarn org.jetbrains.annotations.**

# ---------------- Common optional-dep warnings ----------------------
-dontwarn javax.annotation.**
-dontwarn org.conscrypt.**
-dontwarn org.bouncycastle.**
-dontwarn org.openjsse.**
-dontwarn com.google.errorprone.annotations.**
-dontwarn java.lang.invoke.**

# Native bridge / WebView JS interface entry points
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keepclasseswithmembers class * {
    native <methods>;
}
