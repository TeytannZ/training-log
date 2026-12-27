package io.github.teytannz.traininglog;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import androidx.core.app.NotificationCompat;

/**
 * The rest between two sets, also when the phone is locked and the page sleeps.
 * A notification counts down with two buttons, and Android's alarm clock ends it at the exact second.
 * What the buttons change is written down here, and the page takes it over when it wakes up.
 */
public class RestAlarm extends BroadcastReceiver {

    private static final String OVER = "over";
    private static final String SKIP = "skip";
    private static final String MORE = "more";
    private static final long MORE_TIME = 30_000;
    /** Someone who didn't look for this long is not waiting any more */
    private static final long OLD = 10 * 60_000;

    private static SharedPreferences store(Context c) {
        return c.getSharedPreferences("rest", Context.MODE_PRIVATE);
    }

    static void set(Context c, String key, long ends, String title, String next, String over, String skip, String more) {
        store(c).edit().clear()
            .putString("key", key).putLong("ends", ends)
            .putString("title", title).putString("next", next).putString("over", over).putString("skip", skip).putString("more", more)
            .commit();
        begin(c);
    }

    static void clear(Context c) {
        store(c).edit().clear().commit();
        stop(c);
        Notices.hide(c, Notices.OVER);
    }

    static String key(Context c) { return store(c).getString("key", null); }
    static long ends(Context c) { return store(c).getLong("ends", 0); }
    static boolean skipped(Context c) { return store(c).getBoolean("skipped", false); }

    /** The person is looking at the app */
    static void seen(Context c) { Notices.hide(c, Notices.OVER); }

    private static PendingIntent call(Context c, String action) {
        return PendingIntent.getBroadcast(c, 0, new Intent(c, RestAlarm.class).setAction(action), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    private static void begin(Context c) {
        SharedPreferences s = store(c);
        long ends = s.getLong("ends", 0);
        AlarmManager alarms = c.getSystemService(AlarmManager.class);
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S || alarms.canScheduleExactAlarms()) {
            alarms.setAlarmClock(new AlarmManager.AlarmClockInfo(ends, Notices.openApp(c)), call(c, OVER));
        } else {
            // Android 12, when the person took the permission away: it may come some seconds late
            alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, ends, call(c, OVER));
        }
        Notices.hide(c, Notices.OVER);
        Notices.show(c, Notices.REST, Notices.make(c, Notices.REST, s.getString("title", ""), s.getString("next", ""))
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setCategory(NotificationCompat.CATEGORY_STOPWATCH)
            .setShowWhen(true).setWhen(ends).setUsesChronometer(true).setChronometerCountDown(true)
            // Newer phones show the clock in the status bar too
            .setRequestPromotedOngoing(true)
            // Android takes it away even if the alarm never comes
            .setTimeoutAfter(Math.max(1, ends - System.currentTimeMillis()) + 5_000)
            .addAction(0, s.getString("skip", ""), call(c, SKIP))
            .addAction(0, s.getString("more", ""), call(c, MORE)));
    }

    private static void stop(Context c) {
        c.getSystemService(AlarmManager.class).cancel(call(c, OVER));
        Notices.hide(c, Notices.REST);
    }

    @Override
    public void onReceive(Context c, Intent intent) {
        SharedPreferences s = store(c);
        // A tap that arrives after the rest was taken away
        if (s.getString("key", null) == null || intent.getAction() == null) return;
        switch (intent.getAction()) {
            case OVER:
                stop(c);
                if (MainActivity.visible) return;
                Notices.show(c, Notices.OVER, Notices.make(c, Notices.OVER, s.getString("over", ""), s.getString("next", ""))
                    .setCategory(NotificationCompat.CATEGORY_ALARM)
                    .setPriority(NotificationCompat.PRIORITY_MAX)
                    .setDefaults(NotificationCompat.DEFAULT_ALL)
                    .setAutoCancel(true)
                    .setTimeoutAfter(OLD));
                return;
            case MORE:
                s.edit().putLong("ends", Math.max(s.getLong("ends", 0), System.currentTimeMillis()) + MORE_TIME).commit();
                begin(c);
                break;
            case SKIP:
                s.edit().putBoolean("skipped", true).commit();
                stop(c);
                break;
            default:
                return;
        }
        PhonePlugin.tell("rest");
    }
}
