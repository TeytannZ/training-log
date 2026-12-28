package io.github.teytannz.traininglog;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.CancellationSignal;
import android.provider.Settings;
import androidx.activity.result.ActivityResult;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.GetCredentialCancellationException;
import androidx.credentials.exceptions.GetCredentialException;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.lang.ref.WeakReference;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Everything the page may ask of Android. The other side is src/platform/phone.ts. */
@CapacitorPlugin(name = "Phone", permissions = @Permission(alias = "notices", strings = Manifest.permission.POST_NOTIFICATIONS))
public class PhonePlugin extends Plugin {

    private static WeakReference<PhonePlugin> open = new WeakReference<>(null);
    private final ExecutorService work = Executors.newSingleThreadExecutor();

    @Override
    public void load() {
        open = new WeakReference<>(this);
    }

    /** Says something to the page, if there is one */
    static void tell(String event) {
        PhonePlugin p = open.get();
        if (p != null) p.notifyListeners(event, new JSObject());
    }

    // ---- The rest

    @PluginMethod
    public void setRest(PluginCall call) {
        RestAlarm.set(getContext(), call.getString("key"), call.getLong("ends", 0L), call.getString("title"), call.getString("next"),
            call.getString("over"), call.getString("skip"), call.getString("more"));
        call.resolve();
    }

    @PluginMethod
    public void clearRest(PluginCall call) {
        RestAlarm.clear(getContext());
        call.resolve();
    }

    @PluginMethod
    public void restNow(PluginCall call) {
        JSObject now = new JSObject();
        String key = RestAlarm.key(getContext());
        if (key != null) now.put("key", key).put("ends", RestAlarm.ends(getContext())).put("skipped", RestAlarm.skipped(getContext()));
        call.resolve(now);
    }

    // ---- Notifications

    @PluginMethod
    public void setLanguage(PluginCall call) {
        Notices.setLanguage(getContext(), call.getString("language", "ar"));
        call.resolve();
    }

    private JSObject allowed() {
        boolean on = NotificationManagerCompat.from(getContext()).areNotificationsEnabled();
        PermissionState state = Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU ? PermissionState.DENIED : getPermissionState("notices");
        boolean canAsk = state == PermissionState.PROMPT || state == PermissionState.PROMPT_WITH_RATIONALE;
        return new JSObject().put("allowed", on ? "yes" : canAsk ? "ask" : "no");
    }

    @PluginMethod
    public void notifications(PluginCall call) {
        call.resolve(allowed());
    }

    @PluginMethod
    public void askNotifications(PluginCall call) {
        if ("ask".equals(allowed().getString("allowed"))) requestPermissionForAlias("notices", call, "answered");
        else call.resolve(allowed());
    }

    @PermissionCallback
    private void answered(PluginCall call) {
        call.resolve(allowed());
    }

    @PluginMethod
    public void openSettings(PluginCall call) {
        getActivity().startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getContext().getPackageName()));
        call.resolve();
    }

    @PluginMethod
    public void remind(PluginCall call) {
        Reminder.set(getContext(), call.getLong("at", 0L), call.getString("title"), call.getString("text"));
        call.resolve();
    }

    // ---- Files

    /** The text waits in a file, not in memory: Android closes an app that carries too much from one screen to another */
    private File keep(PluginCall call, String name) throws IOException {
        File folder = new File(getContext().getCacheDir(), "shared");
        folder.mkdirs();
        File file = new File(folder, new File(name).getName());
        try (OutputStream out = new FileOutputStream(file)) {
            out.write(call.getString("text", "").getBytes(StandardCharsets.UTF_8));
        }
        call.getData().remove("text");
        return file;
    }

    @PluginMethod
    public void saveFile(PluginCall call) {
        try {
            keep(call, "waiting");
        } catch (IOException noSpace) {
            call.reject("No space");
            return;
        }
        Intent ask = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
            .setType(call.getString("type", "text/plain")).putExtra(Intent.EXTRA_TITLE, call.getString("name"));
        startActivityForResult(call, ask, "placeChosen");
    }

    @ActivityCallback
    private void placeChosen(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Intent answer = result.getData();
        Uri place = result.getResultCode() == Activity.RESULT_OK && answer != null ? answer.getData() : null;
        if (place == null) {
            call.resolve(new JSObject().put("saved", false));
            return;
        }
        File waiting = new File(getContext().getCacheDir(), "shared/waiting");
        try (InputStream in = new FileInputStream(waiting); OutputStream out = getContext().getContentResolver().openOutputStream(place, "wt")) {
            Files.copy(in, out);
            call.resolve(new JSObject().put("saved", true));
        } catch (Exception e) {
            call.reject("Not saved");
        } finally {
            waiting.delete();
        }
    }

    @PluginMethod
    public void shareFile(PluginCall call) {
        try {
            Uri file = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".files", keep(call, call.getString("name", "file.txt")));
            Intent send = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_STREAM, file).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            getActivity().startActivity(Intent.createChooser(send, null));
            call.resolve();
        } catch (Exception e) {
            call.reject("Not sent");
        }
    }

    @PluginMethod
    public void shareText(PluginCall call) {
        getActivity().startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, call.getString("text")), null));
        call.resolve();
    }

    // ---- Signing in

    @PluginMethod
    public void signIn(PluginCall call) {
        GetCredentialRequest ask = new GetCredentialRequest.Builder()
            .addCredentialOption(new GetSignInWithGoogleOption.Builder(call.getString("client", "")).build())
            .build();
        CredentialManager.create(getContext()).getCredentialAsync(getActivity(), ask, new CancellationSignal(), ContextCompat.getMainExecutor(getContext()),
            new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                @Override
                public void onResult(GetCredentialResponse answer) {
                    try {
                        call.resolve(new JSObject().put("token", GoogleIdTokenCredential.createFrom(answer.getCredential().getData()).getIdToken()));
                    } catch (Exception e) {
                        call.reject("Not understood", "failed");
                    }
                }

                @Override
                public void onError(GetCredentialException e) {
                    // The names of these reasons are known to src/domain/trouble.ts
                    call.reject(e.getType(), e instanceof GetCredentialCancellationException ? "auth/user-cancelled" : "failed");
                }
            });
    }

    // ---- Updates

    @PluginMethod
    public void lookForUpdate(PluginCall call) {
        boolean anyNetwork = Boolean.TRUE.equals(call.getBoolean("anyNetwork", false));
        work.execute(() -> call.resolve(Updates.look(getContext(), anyNetwork)));
    }

    @PluginMethod
    public void installUpdate(PluginCall call) {
        work.execute(() -> {
            try {
                Updates.install(getContext());
                call.resolve();
            } catch (Exception e) {
                call.reject("Not installed");
            }
        });
    }
}
