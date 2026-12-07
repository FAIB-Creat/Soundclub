package com.sounway.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * Holds shared preference keys for Soundway's Dynamic Island & playback metadata.
 * Does NOT auto-show the Dynamic Island overlay or start the service on BOOT_COMPLETED;
 * the overlay is only shown when the user actively plays music in Soundway.
 */
public class SoundwayBootReceiver extends BroadcastReceiver {

    public static final String PREFS_NAME = "soundway_island_prefs";
    public static final String KEY_LAST_TITLE = "last_title";
    public static final String KEY_LAST_ARTIST = "last_artist";
    public static final String KEY_LAST_ALBUM = "last_album";
    public static final String KEY_LAST_ARTWORK_URL = "last_artwork_url";
    public static final String KEY_LAST_STREAM_URL = "last_stream_url";
    public static final String KEY_LAST_DURATION_MS = "last_duration_ms";
    public static final String KEY_ISLAND_ENABLED = "island_enabled";
    public static final String KEY_CAPSULE_MODE = "capsule_mode";
    public static final String KEY_ISLAND_OFFSET_DP = "island_offset_dp";
    public static final String KEY_ISLAND_FINE_OFFSET_DP = "island_fine_offset_dp";
    public static final String KEY_ISLAND_SYNCED_TOP_PX = "island_synced_top_px";
    public static final String KEY_ISLAND_SYNCED_WIDTH_PX = "island_synced_width_px";
    public static final String KEY_ISLAND_SYNCED_HEIGHT_PX = "island_synced_height_px";

    @Override
    public void onReceive(Context context, Intent intent) {
        // Intentionally do NOT auto-show Dynamic Island or start MusicPlaybackService on boot.
    }
}
