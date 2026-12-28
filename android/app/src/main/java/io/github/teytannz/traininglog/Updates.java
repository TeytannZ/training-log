package io.github.teytannz.traininglog;

import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInstaller;
import android.net.ConnectivityManager;
import android.os.Build;
import com.getcapacitor.JSObject;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import org.json.JSONObject;

/**
 * New versions of this app. Downloaded first, checked, and only then offered. A cut download goes on from where it stopped.
 * Android itself refuses a file that isn't signed with our key. docs/SPEC.md, "Updates".
 */
public class Updates extends BroadcastReceiver {

    private static final String FACTS = "update.json";
    private static final String FILE = "training-log.apk";
    /** Without Wi-Fi for this long, the person is asked */
    private static final long PATIENCE = 3 * 24 * 60 * 60_000L;

    private static SharedPreferences store(Context c) {
        return c.getSharedPreferences("update", Context.MODE_PRIVATE);
    }

    private static File folder(Context c) {
        File f = new File(c.getFilesDir(), "update");
        f.mkdirs();
        return f;
    }

    private static File whole(Context c, long code) { return new File(folder(c), code + ".apk"); }

    private static JSObject state(String name) { return new JSObject().put("state", name); }

    private static JSObject ready(JSONObject facts) { return state("ready").put("news", facts.optJSONObject("news")); }

    /** Takes long. Never call it on the main thread, and never twice at once */
    static synchronized JSObject look(Context c, boolean anyNetwork) {
        SharedPreferences s = store(c);
        JSONObject facts;
        try {
            if (BuildConfig.UPDATES.isEmpty()) return state("none");
            ByteArrayOutputStream text = new ByteArrayOutputStream();
            try (InputStream in = open(FACTS, 0).getInputStream()) { Files.copy(in, text); }
            facts = new JSONObject(new String(text.toByteArray(), StandardCharsets.UTF_8));
            s.edit().putString("facts", facts.toString()).apply();
        } catch (Exception noInternet) {
            // What was downloaded earlier can still be used
            try { facts = new JSONObject(s.getString("facts", "{}")); } catch (Exception broken) { return state("none"); }
        }
        long code = facts.optLong("code");
        clean(c, code);
        if (code <= BuildConfig.VERSION_CODE) return state("none");
        if (whole(c, code).exists()) return ready(facts);
        if (s.getLong("code", 0) != code) s.edit().putLong("code", code).putLong("since", System.currentTimeMillis()).apply();
        if (!anyNetwork && c.getSystemService(ConnectivityManager.class).isActiveNetworkMetered()) {
            boolean long_ = System.currentTimeMillis() - s.getLong("since", 0) > PATIENCE;
            return long_ ? state("ask").put("bytes", facts.optLong("bytes")) : state("none");
        }
        try {
            download(c, code, facts.getLong("bytes"), facts.getString("sha256"));
            return ready(facts);
        } catch (Exception cut) {
            return state("none");
        }
    }

    private static HttpURLConnection open(String name, long from) throws IOException {
        HttpURLConnection h = (HttpURLConnection) new URL(BuildConfig.UPDATES + name).openConnection();
        h.setConnectTimeout(15_000);
        h.setReadTimeout(30_000);
        if (from > 0) h.setRequestProperty("Range", "bytes=" + from + "-");
        if (h.getResponseCode() >= 400) throw new IOException("HTTP " + h.getResponseCode());
        return h;
    }

    private static void download(Context c, long code, long bytes, String sha256) throws Exception {
        File part = new File(folder(c), code + ".part");
        // The app may have been closed between the last byte and the check. Asking for more would then fail for ever
        if (part.length() < bytes) {
            HttpURLConnection h = open(FILE, part.length());
            boolean goesOn = h.getResponseCode() == HttpURLConnection.HTTP_PARTIAL;
            try (InputStream in = h.getInputStream(); OutputStream out = new FileOutputStream(part, goesOn)) {
                Files.copy(in, out);
            }
        }
        if (!sha256.equalsIgnoreCase(sum(part))) {
            part.delete();
            throw new IOException("Not what was published");
        }
        if (!part.renameTo(whole(c, code))) throw new IOException("No space");
    }

    private static String sum(File f) throws Exception {
        MessageDigest d = MessageDigest.getInstance("SHA-256");
        byte[] some = new byte[65536];
        try (InputStream in = new FileInputStream(f)) {
            for (int n; (n = in.read(some)) > 0; ) d.update(some, 0, n);
        }
        StringBuilder text = new StringBuilder();
        for (byte b : d.digest()) text.append(String.format("%02x", b));
        return text.toString();
    }

    /** Only the newest version is worth its place */
    private static void clean(Context c, long code) {
        File[] files = folder(c).listFiles();
        if (files == null) return;
        for (File f : files) if (code <= BuildConfig.VERSION_CODE || !f.getName().startsWith(code + ".")) f.delete();
    }

    /** Hands the file to Android. This app closes when Android puts the new one in its place */
    static void install(Context c) throws Exception {
        File file = whole(c, store(c).getLong("code", 0));
        PackageInstaller installer = c.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        p.setAppPackageName(c.getPackageName());
        p.setSize(file.length());
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) p.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        int id = installer.createSession(p);
        try (PackageInstaller.Session session = installer.openSession(id)) {
            try (InputStream in = new FileInputStream(file); OutputStream out = session.openWrite("app", 0, file.length())) {
                Files.copy(in, out);
                session.fsync(out);
            }
            // Android writes its answer into this, so it can't be immutable
            int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S ? PendingIntent.FLAG_MUTABLE : 0);
            session.commit(PendingIntent.getBroadcast(c, id, new Intent(c, Updates.class), flags).getIntentSender());
        }
    }

    /** Android wants the person to confirm. Where it doesn't, this never happens */
    @Override
    public void onReceive(Context c, Intent intent) {
        int status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        if (status != PackageInstaller.STATUS_PENDING_USER_ACTION) return;
        Intent ask = intent.getParcelableExtra(Intent.EXTRA_INTENT);
        if (ask != null) c.startActivity(ask.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
    }

    /** The new version is in place. An app may not open itself, so a notification does it */
    static void done(Context c) {
        clean(c, 0);
        Notices.show(c, Notices.UPDATE, Notices.make(c, Notices.UPDATE, Notices.words(c, R.string.updated), Notices.words(c, R.string.updated_line)).setAutoCancel(true));
    }
}
