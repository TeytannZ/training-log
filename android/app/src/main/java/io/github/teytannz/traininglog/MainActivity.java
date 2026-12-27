package io.github.teytannz.traininglog;

import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import androidx.core.splashscreen.SplashScreen;
import com.getcapacitor.BridgeActivity;

/** The window that holds the page. */
public class MainActivity extends BridgeActivity {

    /** On the screen now. The page then rings by itself, so the alarm stays quiet */
    static volatile boolean visible = false;

    /** Closes what lies on top of the screen, if there is something */
    private static final String CLOSE_TOP =
        "(()=>{const d=[...document.querySelectorAll('dialog[open]')].at(-1);if(!d)return false;d.close();return true})()";

    @Override
    protected void onCreate(Bundle state) {
        SplashScreen.installSplashScreen(this);
        registerPlugin(PhonePlugin.class);
        super.onCreate(state);
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (getBridge() == null) {
                    finish();
                    return;
                }
                WebView page = getBridge().getWebView();
                page.evaluateJavascript(CLOSE_TOP, (closed) -> {
                    if ("true".equals(closed)) return;
                    if (page.canGoBack()) page.goBack();
                    else moveTaskToBack(true);
                });
            }
        });
    }

    @Override
    public void onResume() {
        super.onResume();
        visible = true;
        RestAlarm.seen(this);
    }

    @Override
    public void onPause() {
        visible = false;
        super.onPause();
    }
}
