import type { CapsuleCornerPosition, CapsuleDisplayMode } from '../types/music';

export const CAPSULE_MODE_STORAGE_KEY = 'soundway_capsule_mode';
export const CAPSULE_CORNER_STORAGE_KEY = 'soundway_capsule_corner';
export const CAPSULE_AUTO_SHRINK_MS = 4000;
export const CAPSULE_EXPANDED_AUTO_COLLAPSE_MS = 5000;

export type SystemCapsulePlatformKind =
  | 'ios_island'
  | 'android_live_alerts'
  | 'standard_mobile'
  | 'desktop';

export interface SystemCapsuleCapability {
  hasNativeSystemCapsule: boolean;
  hasMediaSession: boolean;
  hasDocumentPip: boolean;
  platformKind: SystemCapsulePlatformKind;
  detectedLabel: string;
}

export interface EffectiveCapsuleResolution {
  showFloatingCapsule: boolean;
  useSystemMediaSession: boolean;
  showActiveLyricsInCapsule: boolean;
  mode: CapsuleDisplayMode;
  reasonLabel: string;
}

export interface DeviceDetectionInput {
  userAgent?: string;
  platform?: string;
  maxTouchPoints?: number;
  screenWidth?: number;
  screenHeight?: number;
  devicePixelRatio?: number;
  safeAreaTopPx?: number;
  hasMediaSession?: boolean;
  hasDocumentPip?: boolean;
}

function readSafeAreaTopPx(): number {
  if (typeof window === 'undefined' || typeof document === 'undefined') return 0;
  try {
    const probe = document.createElement('div');
    probe.style.position = 'fixed';
    probe.style.top = '0';
    probe.style.paddingTop = 'env(safe-area-inset-top)';
    probe.style.visibility = 'hidden';
    probe.style.pointerEvents = 'none';
    document.body.appendChild(probe);
    const val = parseFloat(window.getComputedStyle(probe).paddingTop || '0');
    document.body.removeChild(probe);
    return Number.isFinite(val) ? val : 0;
  } catch {
    return 0;
  }
}

function isDynamicIslandIphoneDimensions(w: number, h: number): boolean {
  const shortSide = Math.min(w, h);
  const longSide = Math.max(w, h);
  // iPhone 14 Pro / 15 / 15 Pro (393x852), 14 Pro Max / 15 Plus / 15 Pro Max (430x932),
  // 16 Pro (402x874), 16 Pro Max (440x956)
  return (
    (shortSide === 393 && longSide === 852) ||
    (shortSide === 430 && longSide === 932) ||
    (shortSide === 402 && longSide === 874) ||
    (shortSide === 440 && longSide === 956)
  );
}

/**
 * Detects whether the user's device natively exposes a system Dynamic Island / Live Alerts capsule
 * (modern iOS with Dynamic Island / MediaSession, or modern Android 13+ with MediaSession / Live Alerts).
 */
export function detectSystemCapsuleCapability(
  input?: DeviceDetectionInput
): SystemCapsuleCapability {
  const ua =
    input?.userAgent ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '');
  const platform =
    input?.platform ?? (typeof navigator !== 'undefined' ? navigator.platform : '');
  const maxTouchPoints =
    input?.maxTouchPoints ??
    (typeof navigator !== 'undefined' ? navigator.maxTouchPoints || 0 : 0);
  const screenWidth =
    input?.screenWidth ??
    (typeof window !== 'undefined' ? window.screen?.width || window.innerWidth : 1280);
  const screenHeight =
    input?.screenHeight ??
    (typeof window !== 'undefined' ? window.screen?.height || window.innerHeight : 800);
  const dpr =
    input?.devicePixelRatio ??
    (typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1);
  const safeAreaTopPx = input?.safeAreaTopPx ?? readSafeAreaTopPx();
  const hasMediaSession =
    input?.hasMediaSession ??
    (typeof navigator !== 'undefined' && 'mediaSession' in navigator);
  const hasDocumentPip =
    input?.hasDocumentPip ??
    (typeof window !== 'undefined' && 'documentPictureInPicture' in window);

  const isIphone = /iPhone/i.test(ua);
  const isIpad =
    /iPad/i.test(ua) || (platform === 'MacIntel' && maxTouchPoints > 1);
  const isIos = isIphone || isIpad || /iPod/i.test(ua);

  const iosVersionMatch = ua.match(/OS\s+(\d+)[._]/i);
  const iosMajor = iosVersionMatch ? Number(iosVersionMatch[1]) : 0;

  if (isIos) {
    const hasIslandGeometry =
      isIphone &&
      dpr >= 2 &&
      (isDynamicIslandIphoneDimensions(screenWidth, screenHeight) || safeAreaTopPx >= 50);
    const hasModernIosMediaIsland = hasMediaSession && (iosMajor >= 16 || hasIslandGeometry);

    if (hasIslandGeometry || hasModernIosMediaIsland) {
      return {
        hasNativeSystemCapsule: true,
        hasMediaSession,
        hasDocumentPip,
        platformKind: 'ios_island',
        detectedLabel: hasIslandGeometry
          ? 'Dynamic Island iOS terdeteksi'
          : 'Kapsul Media iOS terdeteksi',
      };
    }

    return {
      hasNativeSystemCapsule: false,
      hasMediaSession,
      hasDocumentPip,
      platformKind: 'standard_mobile',
      detectedLabel: 'Perangkat tanpa kapsul sistem bawaan',
    };
  }

  const isAndroid = /Android/i.test(ua);
  if (isAndroid) {
    const androidMatch = ua.match(/Android\s+(\d+)/i);
    const androidMajor = androidMatch ? Number(androidMatch[1]) : 0;
    const hasOemCapsuleHint =
      /\b(ColorOS|OxygenOS|OriginOS|HyperOS|OneUI|OPPO|OnePlus|Realme|vivo|Xiaomi|Redmi|POCO)\b/i.test(
        ua
      );

    // Android 13+ with MediaSession supports system media pill / Live Alerts / Now Bar
    if (hasMediaSession && (androidMajor >= 13 || hasOemCapsuleHint)) {
      return {
        hasNativeSystemCapsule: true,
        hasMediaSession,
        hasDocumentPip,
        platformKind: 'android_live_alerts',
        detectedLabel: 'Android MediaSession & Live Alerts terdeteksi',
      };
    }

    return {
      hasNativeSystemCapsule: false,
      hasMediaSession,
      hasDocumentPip,
      platformKind: 'standard_mobile',
      detectedLabel: 'Android tanpa kapsul sistem · Pakai Kapsul Mini Soundway',
    };
  }

  return {
    hasNativeSystemCapsule: false,
    hasMediaSession,
    hasDocumentPip,
    platformKind: 'desktop',
    detectedLabel: 'Browser / Layar tanpa kapsul bawaan · Kapsul Mini aktif',
  };
}

/**
 * Resolves whether Soundway should render the floating overlay capsule, rely strictly on native system
 * MediaSession/Live Alerts without duplicate overlays, or keep the screen 100% clean.
 */
export function resolveEffectiveCapsuleMode(
  mode: CapsuleDisplayMode,
  capability: SystemCapsuleCapability
): EffectiveCapsuleResolution {
  if (mode === 'notification_only') {
    return {
      showFloatingCapsule: false,
      useSystemMediaSession: true,
      showActiveLyricsInCapsule: false,
      mode,
      reasonLabel: 'Hanya Panel Notifikasi & Lock Screen',
    };
  }

  if (mode === 'always_mini') {
    return {
      showFloatingCapsule: true,
      useSystemMediaSession: true,
      showActiveLyricsInCapsule: true,
      mode,
      reasonLabel: 'Kapsul Mini Soundway selalu aktif beserta lirik',
    };
  }

  // mode === 'auto'
  if (capability.hasNativeSystemCapsule) {
    return {
      showFloatingCapsule: false,
      useSystemMediaSession: true,
      showActiveLyricsInCapsule: false,
      mode,
      reasonLabel: `${capability.detectedLabel} · Tanpa overlay ganda`,
    };
  }

  return {
    showFloatingCapsule: true,
    useSystemMediaSession: true,
    showActiveLyricsInCapsule: true,
    mode,
    reasonLabel: 'Mode Otomatis · Kapsul Mini Melayang aktif',
  };
}

export function resolveNearestCapsuleCorner(
  centerX: number,
  centerY: number,
  viewportWidth: number,
  viewportHeight: number
): CapsuleCornerPosition {
  const isLeft = centerX < viewportWidth * 0.5;
  const isTop = centerY < viewportHeight * 0.5;
  if (isTop && isLeft) return 'top-left';
  if (isTop && !isLeft) return 'top-right';
  if (!isTop && isLeft) return 'bottom-left';
  return 'bottom-right';
}

export function shouldDismissCapsuleOnSwipe(
  deltaY: number,
  velocityY: number,
  currentCorner: CapsuleCornerPosition | 'top-center' = 'top-center'
): boolean {
  // Upward swipe dismiss: either significant upward drag (-38px+) from top/center-top,
  // or clear upward flick velocity anywhere
  if ((currentCorner === 'top-center' || currentCorner.startsWith('top')) && deltaY <= -38) {
    return true;
  }
  if (deltaY <= -76 && velocityY < -0.15) return true;
  if (velocityY <= -0.5 && deltaY <= -22) return true;
  return false;
}

export function readStoredCapsuleMode(): CapsuleDisplayMode {
  if (typeof window === 'undefined') return 'auto';
  try {
    const raw = localStorage.getItem(CAPSULE_MODE_STORAGE_KEY);
    if (raw === 'auto' || raw === 'always_mini' || raw === 'notification_only') {
      return raw;
    }
  } catch {
    // ignore storage errors
  }
  return 'auto';
}

export function persistCapsuleMode(mode: CapsuleDisplayMode): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CAPSULE_MODE_STORAGE_KEY, mode);
  } catch {
    // ignore storage errors
  }
}

export function readStoredCapsuleCorner(): CapsuleCornerPosition {
  if (typeof window === 'undefined') return 'top-right';
  try {
    const raw = localStorage.getItem(CAPSULE_CORNER_STORAGE_KEY);
    if (
      raw === 'top-left' ||
      raw === 'top-right' ||
      raw === 'bottom-left' ||
      raw === 'bottom-right'
    ) {
      return raw;
    }
  } catch {
    // ignore storage errors
  }
  return 'top-right';
}

export function persistCapsuleCorner(corner: CapsuleCornerPosition): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CAPSULE_CORNER_STORAGE_KEY, corner);
  } catch {
    // ignore storage errors
  }
}
