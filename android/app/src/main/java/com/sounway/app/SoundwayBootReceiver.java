package com.sounway.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

/**
 * Restores Soundway's Smart Dynamic Island / Playback metadata state after device reboot
 * or app package replacement so the service is immediately ready.
 */
public class SoundwayBootReceiver extends BroadcastReceiver {

    public static final String PREFS_NAME = "soundway_island_prefs";
    public static final String KEY_LAST_TITLE = "last_title";
    public static final String KEY_LAST_ARTIST = "last_artist";
    public static final String KEY_ISLAND_ENABLED = "island_enabled";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null) return;
        String action = intent.getAction();
        if (Intent.ACTION_BOOT_COMPLETED.equals(action)
                || Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)) {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            boolean islandEnabled = prefs.getBoolean(KEY_ISLAND_ENABLED, true);
            if (!islandEnabled) return;

            String lastTitle = prefs.getString(KEY_LAST_TITLE, "");
            String lastArtist = prefs.getString(KEY_LAST_ARTIST, "");
            if (!lastTitle.isEmpty()) {
                Intent serviceIntent = new Intent(context, MusicPlaybackService.class);
                serviceIntent.setAction(MusicPlaybackService.ACTION_SYNC);
                serviceIntent.putExtra(MusicPlaybackService.EXTRA_TITLE, lastTitle);
                serviceIntent.putExtra(MusicPlaybackService.EXTRA_ARTIST, lastArtist);
                serviceIntent.putExtra(MusicPlaybackService.EXTRA_IS_PLAYING, false);
                try {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                        context.startForegroundService(serviceIntent);
                    } else {
                        context.startService(serviceIntent);
                    }
                } catch (Exception ignored) {
                    // Android 12+ may restrict background FGS start on boot; prefs remain ready
                }
            }
        }
    }
}
