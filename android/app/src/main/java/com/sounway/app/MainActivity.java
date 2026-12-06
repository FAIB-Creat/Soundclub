package com.sounway.app;

import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(SoundwayUpdaterPlugin.class);
        registerPlugin(SoundwayBackgroundPlugin.class);
        super.onCreate(savedInstanceState);
        configureWebViewAudioPlayback();
    }

    @Override
    public void onStart() {
        super.onStart();
        configureWebViewAudioPlayback();
    }

    private void configureWebViewAudioPlayback() {
        if (getBridge() == null) return;
        WebView webView = getBridge().getWebView();
        if (webView == null) return;
        WebSettings settings = webView.getSettings();
        if (settings != null) {
            settings.setMediaPlaybackRequiresUserGesture(false);
        }
    }
}
