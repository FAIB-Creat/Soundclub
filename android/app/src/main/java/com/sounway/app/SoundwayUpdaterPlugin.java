package com.sounway.app;

import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@CapacitorPlugin(name = "SoundwayUpdater")
public class SoundwayUpdaterPlugin extends Plugin {

    private static final int MAX_REDIRECTS = 6;
    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private volatile File pendingInstallApk = null;

    @PluginMethod
    public void downloadAndInstallApk(PluginCall call) {
        String rawUrl = call.getString("url", "");
        String rawFileName = call.getString("fileName", "Soundway-update.apk");

        if (rawUrl == null || !rawUrl.startsWith("https://")) {
            call.reject("URL pembaruan tidak valid.");
            return;
        }

        final String safeFileName = sanitizeApkFileName(rawFileName);

        executor.execute(() -> {
            HttpURLConnection connection = null;
            try {
                Context context = getContext();
                File updatesDir = new File(context.getCacheDir(), "updates");
                if (!updatesDir.exists() && !updatesDir.mkdirs()) {
                    call.reject("Gagal menyiapkan direktori unduhan.");
                    return;
                }

                // Bersihkan APK pembaruan lama sebelum mengunduh versi baru
                File[] existing = updatesDir.listFiles();
                if (existing != null) {
                    for (File oldFile : existing) {
                        if (oldFile.isFile() && oldFile.getName().endsWith(".apk")) {
                            //noinspection ResultOfMethodCallIgnored
                            oldFile.delete();
                        }
                    }
                }

                File targetApk = new File(updatesDir, safeFileName);
                connection = openConnectionFollowingRedirects(rawUrl);

                int statusCode = connection.getResponseCode();
                if (statusCode < 200 || statusCode >= 300) {
                    call.reject("Server rilis mengembalikan kode HTTP " + statusCode);
                    return;
                }

                long totalBytes = connection.getContentLengthLong();
                long downloadedBytes = 0;
                int lastReportedPct = -1;

                emitProgress(4);

                try (InputStream input = new BufferedInputStream(connection.getInputStream());
                     FileOutputStream output = new FileOutputStream(targetApk)) {
                    byte[] buffer = new byte[16384];
                    int read;
                    while ((read = input.read(buffer)) != -1) {
                        output.write(buffer, 0, read);
                        downloadedBytes += read;

                        if (totalBytes > 0) {
                            int pct = (int) Math.min(99, Math.max(5, (downloadedBytes * 100L) / totalBytes));
                            if (pct >= lastReportedPct + 2 || pct == 99) {
                                lastReportedPct = pct;
                                emitProgress(pct);
                            }
                        } else {
                            int estPct = (int) Math.min(92, Math.max(10, 10 + (downloadedBytes / 180000L)));
                            if (estPct >= lastReportedPct + 4) {
                                lastReportedPct = estPct;
                                emitProgress(estPct);
                            }
                        }
                    }
                    output.flush();
                }

                if (!targetApk.exists() || targetApk.length() < 1024) {
                    call.reject("Berkas APK hasil unduhan tidak lengkap.");
                    return;
                }

                emitProgress(100);

                getActivity().runOnUiThread(() -> {
                    launchApkInstallerOrRequestPermission(targetApk, call);
                });
            } catch (Exception ex) {
                call.reject("Unduhan APK gagal: " + (ex.getMessage() != null ? ex.getMessage() : "Kesalahan jaringan"));
            } finally {
                if (connection != null) {
                    connection.disconnect();
                }
            }
        });
    }

    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        File apk = pendingInstallApk;
        if (apk != null && apk.exists()) {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O || getContext().getPackageManager().canRequestPackageInstalls()) {
                pendingInstallApk = null;
                try {
                    startInstallerIntent(apk);
                } catch (Exception ignored) {
                    // User can re-tap Install if system cancelled
                }
            }
        }
    }

    private void launchApkInstallerOrRequestPermission(File apkFile, PluginCall call) {
        try {
            Context context = getContext();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !context.getPackageManager().canRequestPackageInstalls()) {
                pendingInstallApk = apkFile;
                Intent settingsIntent = new Intent(
                    Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:" + context.getPackageName())
                );
                settingsIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getActivity().startActivity(settingsIntent);

                JSObject result = new JSObject();
                result.put("status", "permission_requested");
                result.put("filePath", apkFile.getAbsolutePath());
                call.resolve(result);
                return;
            }

            startInstallerIntent(apkFile);

            JSObject result = new JSObject();
            result.put("status", "installer_launched");
            result.put("filePath", apkFile.getAbsolutePath());
            call.resolve(result);
        } catch (Exception ex) {
            call.reject("Tidak dapat membuka pemasang APK: " + (ex.getMessage() != null ? ex.getMessage() : "Unknown error"));
        }
    }

    private void startInstallerIntent(File apkFile) {
        Context context = getContext();
        String authority = context.getPackageName() + ".fileprovider";
        Uri apkUri = FileProvider.getUriForFile(context, authority, apkFile);

        Intent installIntent = new Intent(Intent.ACTION_VIEW);
        installIntent.setDataAndType(apkUri, "application/vnd.android.package-archive");
        installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
        getActivity().startActivity(installIntent);
    }

    private void emitProgress(int percent) {
        JSObject payload = new JSObject();
        payload.put("percent", percent);
        notifyListeners("downloadProgress", payload);
    }

    private HttpURLConnection openConnectionFollowingRedirects(String initialUrl) throws Exception {
        String currentUrl = initialUrl;
        for (int i = 0; i < MAX_REDIRECTS; i++) {
            URL url = new URL(currentUrl);
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setInstanceFollowRedirects(false);
            conn.setConnectTimeout(15000);
            conn.setReadTimeout(30000);
            conn.setRequestProperty("Accept", "application/octet-stream, application/vnd.android.package-archive");
            conn.setRequestProperty("User-Agent", "Soundway-Android-Updater/4.6.3");

            int code = conn.getResponseCode();
            if (code == HttpURLConnection.HTTP_MOVED_PERM
                || code == HttpURLConnection.HTTP_MOVED_TEMP
                || code == HttpURLConnection.HTTP_SEE_OTHER
                || code == 307
                || code == 308) {
                String nextLocation = conn.getHeaderField("Location");
                conn.disconnect();
                if (nextLocation == null || !nextLocation.startsWith("https://")) {
                    throw new IllegalStateException("Redirect URL tidak valid.");
                }
                currentUrl = nextLocation;
                continue;
            }
            return conn;
        }
        throw new IllegalStateException("Terlalu banyak pengalihan saat mengunduh APK.");
    }

    private static String sanitizeApkFileName(String rawName) {
        String base = rawName == null ? "" : rawName.replaceAll("[^a-zA-Z0-9._-]", "");
        if (base.isEmpty()) base = "Soundway-update.apk";
        if (!base.toLowerCase().endsWith(".apk")) base = base + ".apk";
        return base;
    }
}
