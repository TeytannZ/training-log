# The page calls these by name
-keep class io.github.teytannz.traininglog.PhonePlugin { *; }
-keep class com.google.android.libraries.identity.googleid.** { *; }
-if class androidx.credentials.CredentialManager
-keep class androidx.credentials.playservices.** { *; }
