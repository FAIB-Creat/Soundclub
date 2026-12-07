package com.sounway.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;
import android.support.v4.media.MediaMetadataCompat;
import android.support.v4.media.session.MediaSessionCompat;
import android.support.v4.media.session.PlaybackStateCompat;
import androidx.annotation.Nullable;
import androidx.core.app.NotificationCompat;
import androidx.core.app.ServiceCompat;
import androidx.media.session.MediaButtonReceiver;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MusicPlaybackService extends Service {

    public static final String CHANNEL_ID = "soundway_playback_channel";
    public static final int NOTIFICATION_ID = 4631;

    public static final String ACTION_SYNC = "com.sounway.app.action.SYNC";
    public static final String ACTION_PLAY = "com.sounway.app.action.PLAY";
    public static final String ACTION_PAUSE = "com.sounway.app.action.PAUSE";
    public static final String ACTION_NEXT = "com.sounway.app.action.NEXT";
    public static final String ACTION_PREV = "com.sounway.app.action.PREV";
    public static final String ACTION_STOP = "com.sounway.app.action.STOP";

    public static final String EXTRA_TITLE = "title";
    public static final String EXTRA_ARTIST = "artist";
    public static final String EXTRA_ALBUM = "album";
    public static final String EXTRA_ARTWORK_URL = "artworkUrl";
    public static final String EXTRA_STREAM_URL = "streamUrl";
    public static final String EXTRA_IS_PLAYING = "isPlaying";
    public static final String EXTRA_POSITION_MS = "positionMs";
    public static final String EXTRA_DURATION_MS = "durationMs";
    public static final String EXTRA_SPEED = "playbackSpeed";
    public static final String EXTRA_NEXT_TITLE = "nextTitle";
    public static final String EXTRA_NEXT_ARTIST = "nextArtist";
    public static final String EXTRA_NEXT_ARTWORK_URL = "nextArtworkUrl";
    public static final String EXTRA_NEXT_STREAM_URL = "nextStreamUrl";
    public static final String EXTRA_NEXT_DURATION_MS = "nextDurationMs";

    public interface ActionListener {
        void onMediaAction(String action, long seekPositionMs);
    }

    public static class Snapshot {
        public final boolean takeoverActive;
        public final boolean isPlaying;
        public final long positionMs;
        public final long durationMs;
        public final String title;
        public final String artist;

        public Snapshot(
            boolean takeoverActive,
            boolean isPlaying,
            long positionMs,
            long durationMs,
            String title,
            String artist
        ) {
            this.takeoverActive = takeoverActive;
            this.isPlaying = isPlaying;
            this.positionMs = positionMs;
            this.durationMs = durationMs;
            this.title = title;
            this.artist = artist;
        }
    }

    private static volatile ActionListener actionListener;
    private static volatile MusicPlaybackService activeInstance;

    public static void setActionListener(@Nullable ActionListener listener) {
        actionListener = listener;
    }

    public static Snapshot getSnapshot() {
        MusicPlaybackService svc = activeInstance;
        if (svc == null) {
            return new Snapshot(false, false, 0L, 0L, "", "");
        }
        return svc.buildSnapshot();
    }

    private MediaSessionCompat mediaSession;
    private NotificationManager notificationManager;
    private AudioManager audioManager;
    private AudioFocusRequest audioFocusRequest;
    private PowerManager.WakeLock wakeLock;
    private WifiManager.WifiLock wifiLock;

    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private final ExecutorService artworkExecutor = Executors.newSingleThreadExecutor();

    private MediaPlayer nativePlayer;
    private boolean nativePlayerPrepared = false;
    private volatile boolean takeoverActive = false;

    private String currentTitle = "Soundway";
    private String currentArtist = "Pemutar Musik";
    private String currentAlbum = "Soundway";
    private String currentArtworkUrl = "";
    private String currentStreamUrl = "";
    private volatile boolean isPlaying = false;
    private volatile boolean playbackWanted = false;
    private long lastPositionMs = 0L;
    private long lastPositionSyncedAtElapsed = 0L;
    private long currentDurationMs = 0L;
    private float currentSpeed = 1.0f;

    private String nextTitle = "";
    private String nextArtist = "";
    private String nextArtworkUrl = "";
    private String nextStreamUrl = "";
    private long nextDurationMs = 0L;

    private String loadedArtworkUrl = "";
    private Bitmap cachedArtworkBitmap = null;
    private Bitmap defaultLauncherBitmap = null;
    private boolean foregroundStarted = false;

    private final AudioManager.OnAudioFocusChangeListener audioFocusChangeListener = focusChange -> {
        if (!takeoverActive || nativePlayer == null) {
            return;
        }
        if (focusChange == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK) {
            try {
                nativePlayer.setVolume(0.28f, 0.28f);
            } catch (Exception ignored) {}
        } else if (focusChange == AudioManager.AUDIOFOCUS_GAIN) {
            try {
                nativePlayer.setVolume(1.0f, 1.0f);
                if (playbackWanted && nativePlayerPrepared && !nativePlayer.isPlaying()) {
                    nativePlayer.start();
                    isPlaying = true;
                    updateMediaSessionAndNotification();
                }
            } catch (Exception ignored) {}
        } else if (focusChange == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) {
            try {
                if (nativePlayerPrepared && nativePlayer.isPlaying()) {
                    lastPositionMs = safeGetNativePosition();
                    lastPositionSyncedAtElapsed = SystemClock.elapsedRealtime();
                    nativePlayer.pause();
                    isPlaying = false;
                    updateMediaSessionAndNotification();
                }
            } catch (Exception ignored) {}
        } else if (focusChange == AudioManager.AUDIOFOCUS_LOSS) {
            pauseNativeTakeoverPlayback();
        }
    };

    @Override
    public void onCreate() {
        super.onCreate();
        activeInstance = this;
        notificationManager = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        audioManager = (AudioManager) getApplicationContext().getSystemService(Context.AUDIO_SERVICE);
        createNotificationChannel();

        defaultLauncherBitmap = BitmapFactory.decodeResource(getResources(), R.mipmap.ic_launcher);
        cachedArtworkBitmap = defaultLauncherBitmap;

        initPowerLocks();
        initMediaSession();
    }

    private void initPowerLocks() {
        try {
            PowerManager pm = (PowerManager) getApplicationContext().getSystemService(Context.POWER_SERVICE);
            if (pm != null) {
                wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "Soundway::PlaybackWakeLock");
                wakeLock.setReferenceCounted(false);
            }
        } catch (Exception ignored) {}

        try {
            WifiManager wm = (WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE);
            if (wm != null) {
                int wifiMode = Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q
                    ? WifiManager.WIFI_MODE_FULL_LOW_LATENCY
                    : WifiManager.WIFI_MODE_FULL_HIGH_PERF;
                wifiLock = wm.createWifiLock(wifiMode, "Soundway::PlaybackWifiLock");
                wifiLock.setReferenceCounted(false);
            }
        } catch (Exception ignored) {}
    }

    private void initMediaSession() {
        mediaSession = new MediaSessionCompat(this, "SoundwayMediaSession");
        mediaSession.setFlags(
            MediaSessionCompat.FLAG_HANDLES_MEDIA_BUTTONS
                | MediaSessionCompat.FLAG_HANDLES_TRANSPORT_CONTROLS
        );
        mediaSession.setCallback(new MediaSessionCompat.Callback() {
            @Override
            public void onPlay() {
                handleUserPlayAction();
            }

            @Override
            public void onPause() {
                handleUserPauseAction();
            }

            @Override
            public void onSkipToNext() {
                handleUserNextAction();
            }

            @Override
            public void onSkipToPrevious() {
                handleUserPrevAction();
            }

            @Override
            public void onSeekTo(long pos) {
                handleUserSeekAction(Math.max(0L, pos));
            }

            @Override
            public void onStop() {
                handleUserStopAction();
            }
        });
        mediaSession.setActive(true);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent == null) {
            ensureForegroundStarted();
            if (!isPlaying && !takeoverActive) {
                stopForegroundAndSelf();
            } else {
                updateMediaSessionAndNotification();
            }
            return START_STICKY;
        }

        if (mediaSession != null && Intent.ACTION_MEDIA_BUTTON.equals(intent.getAction())) {
            MediaButtonReceiver.handleIntent(mediaSession, intent);
        }
        String action = intent.getAction();
        if (ACTION_SYNC.equals(action)) {
            applySyncIntent(intent);
        } else if (ACTION_PLAY.equals(action)) {
            handleUserPlayAction();
        } else if (ACTION_PAUSE.equals(action)) {
            handleUserPauseAction();
        } else if (ACTION_NEXT.equals(action)) {
            handleUserNextAction();
        } else if (ACTION_PREV.equals(action)) {
            handleUserPrevAction();
        } else if (ACTION_STOP.equals(action)) {
            ensureForegroundStarted();
            handleUserStopAction();
        } else {
            ensureForegroundStarted();
        }

        return START_STICKY;
    }

    private void applySyncIntent(Intent intent) {
        String title = intent.getStringExtra(EXTRA_TITLE);
        String artist = intent.getStringExtra(EXTRA_ARTIST);
        String album = intent.getStringExtra(EXTRA_ALBUM);
        String artworkUrl = intent.getStringExtra(EXTRA_ARTWORK_URL);
        String streamUrl = intent.getStringExtra(EXTRA_STREAM_URL);
        boolean playing = intent.getBooleanExtra(EXTRA_IS_PLAYING, false);
        long positionMs = Math.max(0L, intent.getLongExtra(EXTRA_POSITION_MS, 0L));
        long durationMs = Math.max(0L, intent.getLongExtra(EXTRA_DURATION_MS, 0L));
        float speed = intent.getFloatExtra(EXTRA_SPEED, 1.0f);
        if (speed <= 0f) speed = 1.0f;

        String nTitle = intent.getStringExtra(EXTRA_NEXT_TITLE);
        String nArtist = intent.getStringExtra(EXTRA_NEXT_ARTIST);
        String nArtwork = intent.getStringExtra(EXTRA_NEXT_ARTWORK_URL);
        String nStream = intent.getStringExtra(EXTRA_NEXT_STREAM_URL);
        long nDur = Math.max(0L, intent.getLongExtra(EXTRA_NEXT_DURATION_MS, 0L));

        // WebView resumed playing: hand playback back cleanly and prevent duplicate native audio.
        if (playing && takeoverActive) {
            stopNativeTakeoverPlayer();
        }

        String nextTitleNorm = (title != null && !title.isEmpty()) ? title : "Soundway";
        String nextArtistNorm = (artist != null && !artist.isEmpty()) ? artist : "Pemutar Musik";
        String nextAlbumNorm = (album != null && !album.isEmpty()) ? album : "Soundway";
        String nextArtNorm = artworkUrl != null ? artworkUrl : "";
        boolean shouldRebuildNotification =
            !foregroundStarted
                || !nextTitleNorm.equals(currentTitle)
                || !nextArtistNorm.equals(currentArtist)
                || !nextAlbumNorm.equals(currentAlbum)
                || !nextArtNorm.equals(currentArtworkUrl)
                || playing != isPlaying
                || durationMs != currentDurationMs;

        currentTitle = nextTitleNorm;
        currentArtist = nextArtistNorm;
        currentAlbum = nextAlbumNorm;
        currentArtworkUrl = nextArtNorm;
        if (streamUrl != null && !streamUrl.isEmpty()) {
            currentStreamUrl = streamUrl;
        }
        isPlaying = playing;
        playbackWanted = playing;
        lastPositionMs = positionMs;
        lastPositionSyncedAtElapsed = SystemClock.elapsedRealtime();
        currentDurationMs = durationMs;
        currentSpeed = speed;

        nextTitle = nTitle != null ? nTitle : "";
        nextArtist = nArtist != null ? nArtist : "";
        nextArtworkUrl = nArtwork != null ? nArtwork : "";
        nextStreamUrl = nStream != null ? nStream : "";
        nextDurationMs = nDur;

        if (isPlaying) {
            acquireLocks();
            requestAudioFocus();
        } else {
            releaseLocks();
        }

        if (!foregroundStarted) {
            ensureForegroundStarted();
        }
        updateMediaSession(shouldRebuildNotification);
        if (shouldRebuildNotification && foregroundStarted && notificationManager != null) {
            notificationManager.notify(NOTIFICATION_ID, buildNotification());
        }
        loadArtworkAsyncIfNeeded(currentArtworkUrl);
    }

    @Override
    public void onTaskRemoved(Intent rootIntent) {
        super.onTaskRemoved(rootIntent);
        // When user swipes Soundway away from Recents while playing, seamlessly hand off
        // playback to native MediaPlayer inside this foreground service so music never stops.
        if (playbackWanted && isValidStreamUrl(currentStreamUrl)) {
            if (!takeoverActive) {
                long resumePos = estimatedPositionMs();
                startNativeTakeoverPlayer(currentStreamUrl, resumePos);
            }
            ensureForegroundStarted();
            updateMediaSessionAndNotification();
        } else if (!takeoverActive) {
            stopForegroundAndSelf();
        }
    }

    private void handleUserPlayAction() {
        playbackWanted = true;
        ActionListener listener = actionListener;
        if (!takeoverActive && listener != null) {
            listener.onMediaAction("play", 0L);
            return;
        }
        if (takeoverActive && nativePlayer != null && nativePlayerPrepared) {
            requestAudioFocus();
            acquireLocks();
            try {
                nativePlayer.start();
                isPlaying = true;
                lastPositionSyncedAtElapsed = SystemClock.elapsedRealtime();
                updateMediaSessionAndNotification();
            } catch (Exception ignored) {}
        } else if (isValidStreamUrl(currentStreamUrl)) {
            startNativeTakeoverPlayer(currentStreamUrl, estimatedPositionMs());
        } else if (listener != null) {
            listener.onMediaAction("play", 0L);
        }
    }

    private void handleUserPauseAction() {
        playbackWanted = false;
        ActionListener listener = actionListener;
        if (!takeoverActive && listener != null) {
            listener.onMediaAction("pause", 0L);
            return;
        }
        pauseNativeTakeoverPlayback();
    }

    private void handleUserNextAction() {
        ActionListener listener = actionListener;
        if (!takeoverActive && listener != null) {
            listener.onMediaAction("next", 0L);
            return;
        }
        if (isValidStreamUrl(nextStreamUrl)) {
            advanceToNextTrackNatively();
        } else if (listener != null) {
            listener.onMediaAction("next", 0L);
        }
    }

    private void handleUserPrevAction() {
        ActionListener listener = actionListener;
        if (!takeoverActive && listener != null) {
            listener.onMediaAction("prev", 0L);
            return;
        }
        if (takeoverActive && nativePlayer != null && nativePlayerPrepared) {
            try {
                nativePlayer.seekTo(0);
                lastPositionMs = 0L;
                lastPositionSyncedAtElapsed = SystemClock.elapsedRealtime();
                updateMediaSessionAndNotification();
            } catch (Exception ignored) {}
        } else if (listener != null) {
            listener.onMediaAction("prev", 0L);
        }
    }

    private void handleUserSeekAction(long positionMs) {
        ActionListener listener = actionListener;
        if (!takeoverActive && listener != null) {
            listener.onMediaAction("seekTo", positionMs);
            return;
        }
        if (takeoverActive && nativePlayer != null && nativePlayerPrepared) {
            try {
                int target = (int) Math.min(Integer.MAX_VALUE, Math.max(0L, positionMs));
                nativePlayer.seekTo(target);
                lastPositionMs = target;
                lastPositionSyncedAtElapsed = SystemClock.elapsedRealtime();
                updateMediaSessionAndNotification();
            } catch (Exception ignored) {}
        } else if (listener != null) {
            listener.onMediaAction("seekTo", positionMs);
        }
    }

    private void handleUserStopAction() {
        playbackWanted = false;
        ActionListener listener = actionListener;
        if (listener != null) {
            listener.onMediaAction("stop", 0L);
        }
        stopNativeTakeoverPlayer();
        stopForegroundAndSelf();
    }

    private void startNativeTakeoverPlayer(String streamUrl, long startPositionMs) {
        if (!isValidStreamUrl(streamUrl)) return;
        takeoverActive = true;
        playbackWanted = true;
        isPlaying = true;
        acquireLocks();
        requestAudioFocus();
        releaseNativePlayerOnly();

        try {
            MediaPlayer mp = new MediaPlayer();
            mp.setWakeMode(getApplicationContext(), PowerManager.PARTIAL_WAKE_LOCK);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                mp.setAudioAttributes(
                    new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                        .build()
                );
            } else {
                mp.setAudioStreamType(AudioManager.STREAM_MUSIC);
            }
            java.util.Map<String, String> headers = new java.util.HashMap<>();
            headers.put("User-Agent", "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36");
            headers.put("Referer", "https://www.youtube.com/");
            mp.setDataSource(getApplicationContext(), android.net.Uri.parse(streamUrl), headers);
            mp.setOnPreparedListener(player -> {
                if (player != nativePlayer) return;
                nativePlayerPrepared = true;
                int dur = player.getDuration();
                if (dur > 0) {
                    currentDurationMs = dur;
                }
                if (startPositionMs > 500 && (dur <= 0 || startPositionMs < dur - 1000)) {
                    try {
                        player.seekTo((int) startPositionMs);
                        lastPositionMs = startPositionMs;
                    } catch (Exception ignored) {}
                }
                lastPositionSyncedAtElapsed = SystemClock.elapsedRealtime();
                if (playbackWanted) {
                    player.start();
                    isPlaying = true;
                } else {
                    isPlaying = false;
                }
                updateMediaSessionAndNotification();
            });
            mp.setOnCompletionListener(player -> {
                if (player != nativePlayer) return;
                if (isValidStreamUrl(nextStreamUrl)) {
                    advanceToNextTrackNatively();
                } else {
                    isPlaying = false;
                    playbackWanted = false;
                    lastPositionMs = 0L;
                    lastPositionSyncedAtElapsed = SystemClock.elapsedRealtime();
                    releaseLocks();
                    updateMediaSessionAndNotification();
                }
            });
            mp.setOnErrorListener((player, what, extra) -> {
                if (player == nativePlayer) {
                    nativePlayerPrepared = false;
                    isPlaying = false;
                    updateMediaSessionAndNotification();
                }
                return true;
            });
            nativePlayer = mp;
            nativePlayerPrepared = false;
            mp.prepareAsync();
        } catch (Exception ex) {
            nativePlayerPrepared = false;
            isPlaying = false;
            updateMediaSessionAndNotification();
        }
    }

    private void advanceToNextTrackNatively() {
        if (!isValidStreamUrl(nextStreamUrl)) return;
        currentTitle = !nextTitle.isEmpty() ? nextTitle : "Soundway";
        currentArtist = !nextArtist.isEmpty() ? nextArtist : "Pemutar Musik";
        currentArtworkUrl = nextArtworkUrl;
        currentStreamUrl = nextStreamUrl;
        currentDurationMs = nextDurationMs;
        lastPositionMs = 0L;
        lastPositionSyncedAtElapsed = SystemClock.elapsedRealtime();

        nextTitle = "";
        nextArtist = "";
        nextArtworkUrl = "";
        nextStreamUrl = "";
        nextDurationMs = 0L;

        startNativeTakeoverPlayer(currentStreamUrl, 0L);
        updateMediaSessionAndNotification();
        loadArtworkAsyncIfNeeded(currentArtworkUrl);
    }

    private void pauseNativeTakeoverPlayback() {
        playbackWanted = false;
        isPlaying = false;
        if (nativePlayer != null && nativePlayerPrepared) {
            try {
                lastPositionMs = safeGetNativePosition();
                lastPositionSyncedAtElapsed = SystemClock.elapsedRealtime();
                if (nativePlayer.isPlaying()) {
                    nativePlayer.pause();
                }
            } catch (Exception ignored) {}
        }
        releaseLocks();
        updateMediaSessionAndNotification();
    }

    private void stopNativeTakeoverPlayer() {
        takeoverActive = false;
        releaseNativePlayerOnly();
    }

    private void releaseNativePlayerOnly() {
        nativePlayerPrepared = false;
        if (nativePlayer != null) {
            try {
                if (nativePlayer.isPlaying()) {
                    nativePlayer.stop();
                }
            } catch (Exception ignored) {}
            try {
                nativePlayer.reset();
            } catch (Exception ignored) {}
            try {
                nativePlayer.release();
            } catch (Exception ignored) {}
            nativePlayer = null;
        }
    }

    private long safeGetNativePosition() {
        if (nativePlayer != null && nativePlayerPrepared) {
            try {
                return Math.max(0L, nativePlayer.getCurrentPosition());
            } catch (Exception ignored) {}
        }
        return lastPositionMs;
    }

    private long estimatedPositionMs() {
        if (takeoverActive && nativePlayer != null && nativePlayerPrepared) {
            return safeGetNativePosition();
        }
        if (!isPlaying || lastPositionSyncedAtElapsed <= 0L) {
            return lastPositionMs;
        }
        long elapsed = Math.max(0L, SystemClock.elapsedRealtime() - lastPositionSyncedAtElapsed);
        long est = lastPositionMs + (long) (elapsed * currentSpeed);
        if (currentDurationMs > 0L) {
            est = Math.min(currentDurationMs, est);
        }
        return est;
    }

    private Snapshot buildSnapshot() {
        return new Snapshot(
            takeoverActive,
            isPlaying,
            estimatedPositionMs(),
            currentDurationMs,
            currentTitle,
            currentArtist
        );
    }

    private void ensureForegroundStarted() {
        Notification notification = buildNotification();
        int fgType = Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q
            ? ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK
            : 0;
        ServiceCompat.startForeground(this, NOTIFICATION_ID, notification, fgType);
        foregroundStarted = true;
    }

    private void updateMediaSessionAndNotification() {
        updateMediaSession(true);
        if (foregroundStarted && notificationManager != null) {
            notificationManager.notify(NOTIFICATION_ID, buildNotification());
        }
    }

    private void updateMediaSession(boolean includeMetadata) {
        if (mediaSession == null) return;
        if (includeMetadata) {
            MediaMetadataCompat.Builder metaBuilder = new MediaMetadataCompat.Builder()
                .putString(MediaMetadataCompat.METADATA_KEY_TITLE, currentTitle)
                .putString(MediaMetadataCompat.METADATA_KEY_ARTIST, currentArtist)
                .putString(MediaMetadataCompat.METADATA_KEY_ALBUM, currentAlbum)
                .putLong(MediaMetadataCompat.METADATA_KEY_DURATION, currentDurationMs);
            if (cachedArtworkBitmap != null && !cachedArtworkBitmap.isRecycled()) {
                metaBuilder.putBitmap(MediaMetadataCompat.METADATA_KEY_ALBUM_ART, cachedArtworkBitmap);
            }
            mediaSession.setMetadata(metaBuilder.build());
        }

        int state = isPlaying ? PlaybackStateCompat.STATE_PLAYING : PlaybackStateCompat.STATE_PAUSED;
        long actions = PlaybackStateCompat.ACTION_PLAY
            | PlaybackStateCompat.ACTION_PAUSE
            | PlaybackStateCompat.ACTION_PLAY_PAUSE
            | PlaybackStateCompat.ACTION_SKIP_TO_NEXT
            | PlaybackStateCompat.ACTION_SKIP_TO_PREVIOUS
            | PlaybackStateCompat.ACTION_SEEK_TO
            | PlaybackStateCompat.ACTION_STOP;
        PlaybackStateCompat playbackState = new PlaybackStateCompat.Builder()
            .setActions(actions)
            .setState(state, estimatedPositionMs(), isPlaying ? currentSpeed : 0f, SystemClock.elapsedRealtime())
            .build();
        mediaSession.setPlaybackState(playbackState);
        mediaSession.setActive(true);
    }

    private Notification buildNotification() {
        Intent openIntent = new Intent(this, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent contentIntent = PendingIntent.getActivity(
            this,
            0,
            openIntent,
            immutablePendingFlags()
        );

        PendingIntent prevIntent = servicePendingIntent(ACTION_PREV, 101);
        PendingIntent toggleIntent = servicePendingIntent(isPlaying ? ACTION_PAUSE : ACTION_PLAY, 102);
        PendingIntent nextIntent = servicePendingIntent(ACTION_NEXT, 103);
        PendingIntent stopIntent = servicePendingIntent(ACTION_STOP, 104);

        NotificationCompat.Builder builder = new NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(currentTitle)
            .setContentText(currentArtist)
            .setSubText(currentAlbum)
            .setLargeIcon(cachedArtworkBitmap != null ? cachedArtworkBitmap : defaultLauncherBitmap)
            .setContentIntent(contentIntent)
            .setDeleteIntent(stopIntent)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setCategory(NotificationCompat.CATEGORY_TRANSPORT)
            .setOnlyAlertOnce(true)
            .setOngoing(isPlaying)
            .setShowWhen(false)
            .addAction(
                android.R.drawable.ic_media_previous,
                "Sebelumnya",
                prevIntent
            )
            .addAction(
                isPlaying ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play,
                isPlaying ? "Jeda" : "Putar",
                toggleIntent
            )
            .addAction(
                android.R.drawable.ic_media_next,
                "Berikutnya",
                nextIntent
            );

        androidx.media.app.NotificationCompat.MediaStyle style =
            new androidx.media.app.NotificationCompat.MediaStyle()
                .setShowActionsInCompactView(0, 1, 2)
                .setShowCancelButton(true)
                .setCancelButtonIntent(stopIntent);
        if (mediaSession != null) {
            style.setMediaSession(mediaSession.getSessionToken());
        }
        builder.setStyle(style);
        return builder.build();
    }

    private PendingIntent servicePendingIntent(String action, int requestCode) {
        Intent intent = new Intent(this, MusicPlaybackService.class);
        intent.setAction(action);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            return PendingIntent.getForegroundService(this, requestCode, intent, immutablePendingFlags());
        }
        return PendingIntent.getService(this, requestCode, intent, immutablePendingFlags());
    }

    private int immutablePendingFlags() {
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            flags |= PendingIntent.FLAG_IMMUTABLE;
        }
        return flags;
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && notificationManager != null) {
            NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID,
                "Pemutaran Musik Soundway",
                NotificationManager.IMPORTANCE_LOW
            );
            channel.setDescription("Kontrol pemutar musik di latar belakang & layar kunci");
            channel.setShowBadge(false);
            channel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            notificationManager.createNotificationChannel(channel);
        }
    }

    private void loadArtworkAsyncIfNeeded(String artworkUrl) {
        if (artworkUrl == null || artworkUrl.trim().isEmpty()) {
            loadedArtworkUrl = "";
            cachedArtworkBitmap = defaultLauncherBitmap;
            return;
        }
        final String targetUrl = artworkUrl.trim();
        if (targetUrl.equals(loadedArtworkUrl) && cachedArtworkBitmap != null) {
            return;
        }
        loadedArtworkUrl = targetUrl;
        artworkExecutor.execute(() -> {
            Bitmap downloaded = downloadBitmap(targetUrl);
            if (downloaded == null) return;
            mainHandler.post(() -> {
                if (targetUrl.equals(loadedArtworkUrl)) {
                    cachedArtworkBitmap = downloaded;
                    updateMediaSessionAndNotification();
                }
            });
        });
    }

    @Nullable
    private Bitmap downloadBitmap(String rawUrl) {
        if (!isValidStreamUrl(rawUrl)) return null;
        HttpURLConnection conn = null;
        try {
            URL url = new URL(rawUrl);
            conn = (HttpURLConnection) url.openConnection();
            conn.setConnectTimeout(4000);
            conn.setReadTimeout(5000);
            conn.setInstanceFollowRedirects(true);
            conn.setRequestProperty("User-Agent", "Soundway-Android/4.6.4");
            if (conn.getResponseCode() < 200 || conn.getResponseCode() >= 300) {
                return null;
            }
            try (InputStream is = conn.getInputStream()) {
                Bitmap bmp = BitmapFactory.decodeStream(is);
                if (bmp == null) return null;
                if (bmp.getWidth() > 512 || bmp.getHeight() > 512) {
                    Bitmap scaled = Bitmap.createScaledBitmap(bmp, 512, 512, true);
                    if (scaled != bmp) {
                        bmp.recycle();
                    }
                    return scaled;
                }
                return bmp;
            }
        } catch (Exception ignored) {
            return null;
        } finally {
            if (conn != null) {
                conn.disconnect();
            }
        }
    }

    private void requestAudioFocus() {
        if (audioManager == null) return;
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                if (audioFocusRequest == null) {
                    AudioAttributes attrs = new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                        .build();
                    audioFocusRequest = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                        .setAudioAttributes(attrs)
                        .setAcceptsDelayedFocusGain(true)
                        .setOnAudioFocusChangeListener(audioFocusChangeListener)
                        .build();
                }
                audioManager.requestAudioFocus(audioFocusRequest);
            } else {
                requestLegacyAudioFocus();
            }
        } catch (Exception ignored) {}
    }

    @SuppressWarnings("deprecation")
    private void requestLegacyAudioFocus() {
        audioManager.requestAudioFocus(
            audioFocusChangeListener,
            AudioManager.STREAM_MUSIC,
            AudioManager.AUDIOFOCUS_GAIN
        );
    }

    private void abandonAudioFocus() {
        if (audioManager == null) return;
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && audioFocusRequest != null) {
                audioManager.abandonAudioFocusRequest(audioFocusRequest);
            } else {
                abandonLegacyAudioFocus();
            }
        } catch (Exception ignored) {}
    }

    @SuppressWarnings("deprecation")
    private void abandonLegacyAudioFocus() {
        audioManager.abandonAudioFocus(audioFocusChangeListener);
    }

    private void acquireLocks() {
        try {
            if (wakeLock != null && !wakeLock.isHeld()) {
                wakeLock.acquire(4 * 60 * 60 * 1000L);
            }
        } catch (Exception ignored) {}
        try {
            if (wifiLock != null && !wifiLock.isHeld()) {
                wifiLock.acquire();
            }
        } catch (Exception ignored) {}
    }

    private void releaseLocks() {
        try {
            if (wakeLock != null && wakeLock.isHeld()) {
                wakeLock.release();
            }
        } catch (Exception ignored) {}
        try {
            if (wifiLock != null && wifiLock.isHeld()) {
                wifiLock.release();
            }
        } catch (Exception ignored) {}
    }

    private void stopForegroundAndSelf() {
        isPlaying = false;
        playbackWanted = false;
        releaseLocks();
        abandonAudioFocus();
        if (foregroundStarted) {
            ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE);
            foregroundStarted = false;
        }
        stopSelf();
    }

    private static boolean isValidStreamUrl(@Nullable String url) {
        if (url == null) return false;
        String trimmed = url.trim();
        return trimmed.startsWith("https://") || trimmed.startsWith("http://");
    }

    @Nullable
    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public void onDestroy() {
        activeInstance = null;
        stopNativeTakeoverPlayer();
        releaseLocks();
        abandonAudioFocus();
        if (mediaSession != null) {
            mediaSession.setActive(false);
            mediaSession.release();
            mediaSession = null;
        }
        artworkExecutor.shutdownNow();
        super.onDestroy();
    }
}
