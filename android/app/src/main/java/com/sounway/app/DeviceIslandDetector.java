package com.sounway.app;

import android.app.Activity;
import android.content.Context;
import android.graphics.Rect;
import android.os.Build;
import android.provider.Settings;
import android.view.DisplayCutout;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.view.WindowMetrics;
import java.util.List;
import java.util.Locale;

/**
 * Provides display cutout geometry and overlay permission checks for Soundway's
 * hardware-accelerated native Dynamic Island capsule outside the app.
 */
public final class DeviceIslandDetector {

    private DeviceIslandDetector() {}

    /**
     * Always returns false because Android OEM capsules (Realme/OPPO/Xiaomi/Samsung/vivo)
     * do not expose live lyric/artwork Dynamic Island APIs to third-party music apps.
     */
    public static boolean hasNativeSystemIsland(Context context) {
        return false;
    }

    public static boolean hasOemStatusBarCapsuleHint(Context context) {
        String manufacturer = (Build.MANUFACTURER != null ? Build.MANUFACTURER : "").toLowerCase(Locale.ROOT);
        String brand = (Build.BRAND != null ? Build.BRAND : "").toLowerCase(Locale.ROOT);

        if ((manufacturer.contains("xiaomi") || brand.contains("redmi") || brand.contains("poco"))
                && Build.VERSION.SDK_INT >= 34) {
            return true;
        }
        if ((manufacturer.contains("realme") || brand.contains("realme"))
                && Build.VERSION.SDK_INT >= 33) {
            return true;
        }
        if (manufacturer.contains("samsung") && Build.VERSION.SDK_INT >= 35) {
            return true;
        }
        if ((manufacturer.contains("vivo") || brand.contains("iqoo"))
                && Build.VERSION.SDK_INT >= 34) {
            return true;
        }
        return (manufacturer.contains("oneplus") || brand.contains("oneplus")
                || manufacturer.contains("oppo") || brand.contains("oppo"))
                && Build.VERSION.SDK_INT >= 34;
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
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R && context != null) {
                WindowManager wm = (WindowManager) context.getSystemService(Context.WINDOW_SERVICE);
                if (wm != null) {
                    WindowMetrics metrics = wm.getCurrentWindowMetrics();
                    DisplayCutout cutout = metrics.getWindowInsets().getDisplayCutout();
                    return cutout != null && !cutout.getBoundingRects().isEmpty();
                }
            }
        } catch (Throwable ignored) {
            // Safe fallback
        }
        return false;
    }

    /**
     * Computes top Y margin (px) so the Dynamic Island capsule wraps neatly
     * right over/below the front-camera punch-hole without colliding with status bar edges.
     */
    public static int getOverlayTopOffsetPx(Context context) {
        if (context == null) return 18;
        int defaultOffset = 18;
        try {
            float density = context.getResources().getDisplayMetrics().density;
            defaultOffset = Math.round(8f * density);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                WindowManager wm = (WindowManager) context.getSystemService(Context.WINDOW_SERVICE);
                if (wm != null) {
                    DisplayCutout cutout = wm.getCurrentWindowMetrics().getWindowInsets().getDisplayCutout();
                    if (cutout != null) {
                        List<Rect> rects = cutout.getBoundingRects();
                        if (!rects.isEmpty()) {
                            int top = rects.get(0).top;
                            return Math.max(Math.round(4f * density), top);
                        }
                        int safeTop = cutout.getSafeInsetTop();
                        if (safeTop > 0) {
                            return Math.max(Math.round(6f * density), Math.round(safeTop * 0.25f));
                        }
                    }
                }
            }
        } catch (Throwable ignored) {
            // Fall through to default cutout-friendly offset
        }
        return defaultOffset;
    }

    public static boolean canDrawOverlay(Context context) {
        if (context == null) return false;
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                return Settings.canDrawOverlays(context);
            }
            return true;
        } catch (Throwable ignored) {
            return false;
        }
    }
}
