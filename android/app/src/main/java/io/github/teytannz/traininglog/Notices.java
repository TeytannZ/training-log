package io.github.teytannz.traininglog;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.res.Configuration;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import java.util.Locale;

/** What all our notifications share. */
final class Notices {

    static final String REST = "rest";
    static final String OVER = "over";
    static final String REMINDER = "reminder";
    static final String UPDATE = "update";

    private Notices() {}

    static void setLanguage(Context c, String language) {
        c.getSharedPreferences("words", Context.MODE_PRIVATE).edit().putString("language", language).apply();
    }

    /** Our own few words, in the language chosen in the app and not the phone's */
    static String words(Context c, int id) {
        Configuration chosen = new Configuration(c.getResources().getConfiguration());
        chosen.setLocale(Locale.forLanguageTag(c.getSharedPreferences("words", Context.MODE_PRIVATE).getString("language", "ar")));
        return c.createConfigurationContext(chosen).getString(id);
    }

    private static void channel(Context c, String id, int name, int importance) {
        NotificationChannel channel = new NotificationChannel(id, words(c, name), importance);
        channel.setShowBadge(false);
        channel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        if (id.equals(OVER)) {
            channel.enableVibration(true);
            channel.setVibrationPattern(new long[] { 0, 400, 200, 400, 200, 400 });
        }
        c.getSystemService(NotificationManager.class).createNotificationChannel(channel);
    }

    /** The person can change the sound of each channel in the phone's settings */
    private static void channels(Context c) {
        channel(c, REST, R.string.channel_rest, NotificationManager.IMPORTANCE_LOW);
        channel(c, OVER, R.string.channel_over, NotificationManager.IMPORTANCE_HIGH);
        channel(c, REMINDER, R.string.channel_reminder, NotificationManager.IMPORTANCE_DEFAULT);
        channel(c, UPDATE, R.string.channel_update, NotificationManager.IMPORTANCE_DEFAULT);
    }

    static PendingIntent openApp(Context c) {
        Intent open = new Intent(c, MainActivity.class).setAction(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
        return PendingIntent.getActivity(c, 0, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    static NotificationCompat.Builder make(Context c, String channel, String title, String text) {
        channels(c);
        return new NotificationCompat.Builder(c, channel)
            .setSmallIcon(R.drawable.icon_small)
            .setColor(c.getColor(R.color.stage))
            .setContentTitle(title)
            .setContentText(text)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setContentIntent(openApp(c));
    }

    /** Each channel shows one notification at most */
    static void show(Context c, String channel, NotificationCompat.Builder notice) {
        try {
            NotificationManagerCompat.from(c).notify(channel, 1, notice.build());
        } catch (SecurityException notAllowed) {
            // The person said no to notifications. The page still counts
        }
    }

    static void hide(Context c, String channel) {
        NotificationManagerCompat.from(c).cancel(channel, 1);
    }
}
