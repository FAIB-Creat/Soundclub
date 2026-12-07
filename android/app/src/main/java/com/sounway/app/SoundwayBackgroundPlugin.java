package com.sounway.app;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;

@CapacitorPlugin(
    name = "SoundwayBackground",
    permissions = {
        @Permission(
            alias = "notifications",
            strings = { Manifest.permission.POST_NOTIFICATIONS }
        )
    }
)
public class SoundwayBackgroundPlugin extends Plugin {

    private static final int REQUEST_POST_NOTIFICATIONS_CODE = 46301;
    private volatile boolean requestedNotificationPermission = false;

    private final MusicPlaybackService.ActionListener serviceActionListener = (action, seekPositionMs) -> {
        JSObject payload = new JSObject();
        payload.put("action", action);
        if ("seekTo".equals(action)) {
            payload.put("positionSec", seekPositionMs / 1000.0d);
        }
        notifyListeners("mediaAction", payload);
    };

    @Override
    public void load() {
        super.load();
        MusicPlaybackService.setActionListener(serviceActionListener);
    }

    @Override
    protected void handleOnDestroy() {
        MusicPlaybackService.setActionListener(null);
        super.handleOnDestroy();
    }

    @PluginMethod
    public void syncPlaybackState(PluginCall call) {
        Context context = getContext();
        if (context == null) {
            call.resolve();
            return;
        }

        boolean isPlaying = Boolean.TRUE.equals(call.getBoolean("isPlaying", false));
        if (isPlaying) {
            maybeRequestPostNotificationPermission(context);
        }

        Intent intent = new Intent(context, MusicPlaybackService.class);
        intent.setAction(MusicPlaybackService.ACTION_SYNC);
        intent.putExtra(MusicPlaybackService.EXTRA_TITLE, call.getString("title", "Soundway"));
        intent.putExtra(MusicPlaybackService.EXTRA_ARTIST, call.getString("artist", "Pemutar Musik"));
        intent.putExtra(MusicPlaybackService.EXTRA_ALBUM, call.getString("album", "Soundway"));
        intent.putExtra(MusicPlaybackService.EXTRA_ARTWORK_URL, call.getString("artworkUrl", ""));
        intent.putExtra(MusicPlaybackService.EXTRA_STREAM_URL, call.getString("streamUrl", ""));
        intent.putExtra(MusicPlaybackService.EXTRA_IS_PLAYING, isPlaying);
        intent.putExtra(MusicPlaybackService.EXTRA_POSITION_MS, getLongArg(call, "positionMs", 0L));
        intent.putExtra(MusicPlaybackService.EXTRA_DURATION_MS, getLongArg(call, "durationMs", 0L));
        Float speedObj = call.getFloat("playbackSpeed", 1.0f);
        intent.putExtra(MusicPlaybackService.EXTRA_SPEED, speedObj != null ? speedObj : 1.0f);

        intent.putExtra(MusicPlaybackService.EXTRA_NEXT_TITLE, call.getString("nextTitle", ""));
        intent.putExtra(MusicPlaybackService.EXTRA_NEXT_ARTIST, call.getString("nextArtist", ""));
        intent.putExtra(MusicPlaybackService.EXTRA_NEXT_ARTWORK_URL, call.getString("nextArtworkUrl", ""));
        intent.putExtra(MusicPlaybackService.EXTRA_NEXT_STREAM_URL, call.getString("nextStreamUrl", ""));
        intent.putExtra(MusicPlaybackService.EXTRA_NEXT_DURATION_MS, getLongArg(call, "nextDurationMs", 0L));

        try {
            ContextCompat.startForegroundService(context, intent);
        } catch (Exception ignored) {
            // Fallback silently if background start restriction applies
        }
        call.resolve();
    }

    @PluginMethod
    public void stopPlaybackService(PluginCall call) {
        Context context = getContext();
        if (context != null) {
            try {
                context.stopService(new Intent(context, MusicPlaybackService.class));
            } catch (Exception ignored) {}
        }
        call.resolve();
    }

    @PluginMethod
    public void getNativePlaybackSnapshot(PluginCall call) {
        MusicPlaybackService.Snapshot snap = MusicPlaybackService.getSnapshot();
        JSObject res = new JSObject();
        res.put("takeoverActive", snap.takeoverActive);
        res.put("isPlaying", snap.isPlaying);
        res.put("positionMs", snap.positionMs);
        res.put("durationMs", snap.durationMs);
        res.put("title", snap.title);
        res.put("artist", snap.artist);
        call.resolve(res);
    }

    private void maybeRequestPostNotificationPermission(Context context) {
        if (requestedNotificationPermission) return;
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) return;
        if (ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS)
            == PackageManager.PERMISSION_GRANTED) {
            requestedNotificationPermission = true;
            return;
        }
        if (getActivity() != null) {
            requestedNotificationPermission = true;
            try {
                ActivityCompat.requestPermissions(
                    getActivity(),
                    new String[] { Manifest.permission.POST_NOTIFICATIONS },
                    REQUEST_POST_NOTIFICATIONS_CODE
                );
            } catch (Exception ignored) {}
        }
    }

    @PluginMethod
    public void getIslandCapability(PluginCall call) {
        com.getcapacitor.JSObject ret = new com.getcapacitor.JSObject();
        ret.put("hasNativeIsland", DeviceIslandDetector.hasNativeSystemIsland(getContext()));
        ret.put("canDrawOverlay", DeviceIslandDetector.canDrawOverlay(getContext()));
        call.resolve(ret);
    }

    @PluginMethod
    public void moveToBackground(PluginCall call) {
        if (getActivity() != null) {
            getActivity().runOnUiThread(() -> {
                try {
                    getActivity().moveTaskToBack(true);
                } catch (Exception ignored) {}
            });
        }
        call.resolve();
    }

    private static long getLongArg(PluginCall call, String key, long fallback) {
        Double val = call.getDouble(key);
        if (val == null || Double.isNaN(val) || Double.isInfinite(val)) {
            return fallback;
        }
        return Math.max(0L, Math.round(val));
    }
}
