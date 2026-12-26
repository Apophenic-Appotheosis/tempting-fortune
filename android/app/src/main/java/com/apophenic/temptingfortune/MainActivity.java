package com.apophenic.temptingfortune;

import android.app.Activity;
import android.graphics.Color;
import android.graphics.Rect;
import android.media.AudioManager;
import android.os.Build;
import android.os.Bundle;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Arrays;
import java.util.Collections;

/** Shows the game page full screen. The game itself is assets/index.html; nothing here knows the rules. */
public class MainActivity extends Activity {
    // Saves belong to this address. Changing it would lose every player's save.
    private static final String HOME = "https://appassets.androidplatform.net/index.html";
    private static final long AWAKE_MS = 2 * 60 * 1000;

    // Escape is the game's own "back". On these screens it does nothing, so the app closes instead.
    private static final String BACK =
        "(function(){var s=document.querySelector('#stage [data-screen]'),id=s?s.getAttribute('data-screen'):'';"
        + "if(!document.querySelector('#overlay-root').children.length&&/^(|splash|loader|exited)$/.test(id))return 'leave';"
        + "(document.activeElement||document.body).dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return 'game';})()";

    private WebView web;
    private final Runnable letSleep = () -> getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30
                ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
                : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }

        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(0x12, 0x08, 0x20));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(v -> true);   // holding the lever or a card must not start a text selection
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setTextZoom(100);                      // the board is drawn to size; the phone's font size would break it
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.setWebViewClient(new Client());
        if (Build.VERSION.SDK_INT >= 29) {
            // Keep the phone's edge-swipe "back" off the reels, lever and cards. The top third still has it.
            web.addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or, ob) -> {
                int w = r - l, h = b - t, edge = Math.round(48 * getResources().getDisplayMetrics().density);
                v.setSystemGestureExclusionRects(Arrays.asList(
                    new Rect(0, h / 3, edge, h), new Rect(w - edge, h / 3, w, h)));
            });
        }
        setContentView(web);
        fullScreen();   // also here: a restarted page gets no focus change
        web.loadUrl(HOME);
        stayAwake();
    }

    private final class Client extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            if (HOME.equals(request.getUrl().buildUpon().query(null).fragment(null).build().toString())) {
                try {
                    return new WebResourceResponse("text/html", "utf-8", getAssets().open("index.html"));
                } catch (IOException e) {
                    throw new IllegalStateException("The game page is missing from the app", e);
                }
            }
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found",
                Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            return !request.getUrl().toString().startsWith(HOME);   // nothing leaves the game
        }

        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            recreate();   // the phone reclaimed the page's memory: open it again from the save
            return true;
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript(BACK, answer -> { if (!"\"game\"".equals(answer)) moveTaskToBack(true); });
    }

    /** The screen stays on for two minutes after the last touch, which covers any spin or win. */
    private void stayAwake() {
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web.removeCallbacks(letSleep);
        web.postDelayed(letSleep, AWAKE_MS);
    }

    @Override
    public boolean dispatchTouchEvent(MotionEvent e) {
        if (e.getActionMasked() == MotionEvent.ACTION_DOWN) stayAwake();
        return super.dispatchTouchEvent(e);
    }

    @SuppressWarnings("deprecation")
    private void fullScreen() {
        web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override
    public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) fullScreen();
    }

    // Pausing the page tells the game it is hidden, and the game then stops its music.
    @Override protected void onPause() { web.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }

    @Override
    protected void onDestroy() {
        web.removeCallbacks(letSleep);
        web.destroy();
        super.onDestroy();
    }
}
