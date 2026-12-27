package io.github.teytannz.traininglog;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

/** One reminder on the day a workout is due. The page works out when, and Android restarts and updates must not lose it. */
public class Reminder extends BroadcastReceiver {

    private static SharedPreferences store(Context c) {
        return c.getSharedPreferences("reminder", Context.MODE_PRIVATE);
    }

    private static PendingIntent call(Context c) {
        return PendingIntent.getBroadcast(c, 0, new Intent(c, Reminder.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    /** at 0: no reminder */
    static void set(Context c, long at, String title, String text) {
        store(c).edit().putLong("at", at).putString("title", title).putString("text", text).commit();
        plan(c);
    }

    private static void plan(Context c) {
        long at = store(c).getLong("at", 0);
        AlarmManager alarms = c.getSystemService(AlarmManager.class);
        // Some minutes early or late don't matter here, and cost less battery
        if (at > System.currentTimeMillis()) alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, call(c));
        else alarms.cancel(call(c));
    }

    @Override
    public void onReceive(Context c, Intent intent) {
        String action = intent.getAction();
        if (Intent.ACTION_BOOT_COMPLETED.equals(action) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)) {
            plan(c);
            if (Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)) Updates.done(c);
            return;
        }
        SharedPreferences s = store(c);
        if (s.getLong("at", 0) == 0) return;
        s.edit().putLong("at", 0).commit();
        Notices.show(c, Notices.REMINDER, Notices.make(c, Notices.REMINDER, s.getString("title", ""), s.getString("text", "")).setAutoCancel(true));
    }
}
