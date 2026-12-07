package com.sounway.app;

import android.app.Activity;
import android.content.Context;
import android.os.Build;
import android.provider.Settings;
import android.view.DisplayCutout;
import android.view.WindowInsets;
import java.util.Locale;

/**
 * Detects whether the device has a native OEM Dynamic Island / Live Capsule
 * (Xiaomi HyperOS Dynamic Notch, Realme Mini Capsule, Samsung Now Bar,
 * vivo/iQOO Atomic Island, OnePlus/OPPO Live Alerts) or pill display cutout.
 */
public final class DeviceIslandDetector {

    private DeviceIslandDetector() {}

    public static boolean hasNativeSystemIsland(Context context) {
        String manufacturer = (Build.MANUFACTURER != null ? Build.MANUFACTURER : "").toLowerCase(Locale.ROOT);
        String brand = (Build.BRAND != null ? Build.BRAND : "").toLowerCase(Locale.ROOT);

        // Xiaomi / Redmi / POCO HyperOS (Android 14+ / API 34+)
        if ((manufacturer.contains("xiaomi") || brand.contains("redmi") || brand.contains("poco"))
                && Build.VERSION.SDK_INT >= 34) {
            return true;
        }

        // Realme Mini Capsule (Android 13+ / API 33+)
        if ((manufacturer.contains("realme") || brand.contains("realme"))
                && Build.VERSION.SDK_INT >= 33) {
            return true;
        }

        // Samsung Now Bar (One UI 7 / Android 15+ / API 35+)
        if (manufacturer.contains("samsung") && Build.VERSION.SDK_INT >= 35) {
            return true;
        }

        // vivo / iQOO Atomic Island (OriginOS / FuntouchOS 14+ / API 34+)
        if ((manufacturer.contains("vivo") || brand.contains("iqoo"))
                && Build.VERSION.SDK_INT >= 34) {
            return true;
        }

        // OnePlus / OPPO Live Alerts (OxygenOS / ColorOS 14+ / API 34+)
        if ((manufacturer.contains("oneplus") || brand.contains("oneplus")
                || manufacturer.contains("oppo") || brand.contains("oppo"))
                && Build.VERSION.SDK_INT >= 34) {
            return true;
        }

        return false;
    }

    public static boolean hasDisplayCutout(Context context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P) {
            return false;
        }
        try {
            if (context instanceof Activity) {
                Activity activity = (Activity) context;
                if (activity.getWindow() != null && activity.getWindow().getDecorView() != null) {
                    WindowInsets insets = activity.getWindow().getDecorView().getRootWindowInsets();
                    if (insets != null) {
                        DisplayCutout cutout = insets.getDisplayCutout();
                        return cutout != null && !cutout.getBoundingRects().isEmpty();
                    }
                }
            }
        } catch (Exception ignored) {
            // Safe fallback
        }
        return false;
    }

    public static boolean canDrawOverlay(Context context) {
        if (context == null) return false;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            return Settings.canDrawOverlays(context);
        }
        return true;
    }
}
