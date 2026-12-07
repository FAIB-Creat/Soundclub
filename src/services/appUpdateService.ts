import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import { APP_VERSION } from '../version';

interface SoundwayUpdaterPluginBridge {
  getInstalledVersion(): Promise<{ versionName: string; versionCode?: number }>;
  downloadAndInstallApk(options: {
    url: string;
    fileName: string;
  }): Promise<{ status: 'installer_launched' | 'permission_requested'; filePath?: string }>;
  addListener(
    eventName: 'downloadProgress',
    listenerFunc: (data: { percent: number }) => void
  ): Promise<PluginListenerHandle>;
}

const SoundwayUpdater = registerPlugin<SoundwayUpdaterPluginBridge>('SoundwayUpdater');

export async function getInstalledAppVersion(): Promise<string> {
  if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android') {
    try {
      const info = await SoundwayUpdater.getInstalledVersion();
      if (info?.versionName && info.versionName.trim()) {
        return normalizeVersionString(info.versionName);
      }
    } catch {
      // Fallback to bundled APP_VERSION
    }
  }
  return APP_VERSION;
}

export const GITHUB_RELEASES_LATEST_URL =
  'https://api.github.com/repos/FAIB-Creat/Sounway/releases/latest';

export interface GitHubReleaseAsset {
  name?: string;
  browser_download_url?: string;
  size?: number;
  content_type?: string;
}

export interface GitHubReleaseResponse {
  tag_name?: string;
  name?: string;
  body?: string;
  html_url?: string;
  published_at?: string;
  draft?: boolean;
  prerelease?: boolean;
  assets?: GitHubReleaseAsset[];
}

export interface ApkAssetInfo {
  name: string;
  url: string;
  size: number;
}

export interface AppReleaseInfo {
  tagName: string;
  version: string;
  title: string;
  body: string;
  notes: string[];
  htmlUrl: string;
  publishedAt?: string;
  apkAsset: ApkAssetInfo | null;
}

export interface AppUpdateCheckResult {
  status: 'update_available' | 'up_to_date' | 'error';
  currentVersion: string;
  release?: AppReleaseInfo;
}

export function normalizeVersionString(rawVersion: string): string {
  return rawVersion.trim().replace(/^v/i, '');
}

function parseSemVerCore(rawVersion: string): {
  nums: [number, number, number];
  prerelease: string;
} {
  const normalized = normalizeVersionString(rawVersion);
  const [corePart, prePart = ''] = normalized.split('-', 2);
  const parts = corePart.split('.').map((segment) => {
    const match = segment.match(/^\d+/);
    return match ? Number(match[0]) : 0;
  });
  return {
    nums: [parts[0] || 0, parts[1] || 0, parts[2] || 0],
    prerelease: prePart.trim(),
  };
}

export function compareSemVer(versionA: string, versionB: string): number {
  const a = parseSemVerCore(versionA);
  const b = parseSemVerCore(versionB);
  for (let i = 0; i < 3; i++) {
    if (a.nums[i] > b.nums[i]) return 1;
    if (a.nums[i] < b.nums[i]) return -1;
  }
  if (!a.prerelease && b.prerelease) return 1;
  if (a.prerelease && !b.prerelease) return -1;
  if (a.prerelease && b.prerelease) {
    return a.prerelease.localeCompare(b.prerelease, undefined, { numeric: true });
  }
  return 0;
}

export function isNewerVersion(remoteTag: string, currentVersion = APP_VERSION): boolean {
  const cleanRemote = normalizeVersionString(remoteTag);
  const cleanCurrent = normalizeVersionString(currentVersion);
  if (!cleanRemote || !cleanCurrent) return false;
  return compareSemVer(cleanRemote, cleanCurrent) > 0;
}

export function findApkDownloadAsset(
  assets?: GitHubReleaseAsset[] | null
): ApkAssetInfo | null {
  if (!Array.isArray(assets)) return null;
  const apk = assets.find(
    (a) =>
      typeof a?.name === 'string' &&
      a.name.toLowerCase().endsWith('.apk') &&
      typeof a.browser_download_url === 'string' &&
      a.browser_download_url.startsWith('https://')
  );
  if (!apk || !apk.name || !apk.browser_download_url) return null;
  return {
    name: apk.name.trim(),
    url: apk.browser_download_url,
    size: typeof apk.size === 'number' && Number.isFinite(apk.size) ? apk.size : 0,
  };
}

export function parseReleaseNotesLines(body?: string | null): string[] {
  if (!body || typeof body !== 'string') return [];
  return body
    .split(/\r?\n/)
    .map((line) =>
      line
        .trim()
        .replace(/^#{1,6}\s+/, '')
        .replace(/^[-*•]\s+/, '')
        .replace(/^\d+\.\s+/, '')
        .replace(/\*\*(.*?)\*\*/g, '$1')
        .replace(/`([^`]+)`/g, '$1')
        .trim()
    )
    .filter((line) => line.length > 0 && !/^[-*_]{3,}$/.test(line))
    .slice(0, 12);
}

export async function checkAppUpdate(options?: {
  signal?: AbortSignal;
  currentVersion?: string;
  fetchImpl?: typeof fetch;
}): Promise<AppUpdateCheckResult> {
  const currentVersion = options?.currentVersion || (await getInstalledAppVersion());
  const fetchFn = options?.fetchImpl || fetch;

  const controller = new AbortController();
  const timer =
    typeof setTimeout === 'function' ? setTimeout(() => controller.abort(), 6000) : null;

  const onExternalAbort = () => controller.abort();
  options?.signal?.addEventListener('abort', onExternalAbort, { once: true });

  try {
    const res = await fetchFn(GITHUB_RELEASES_LATEST_URL, {
      headers: {
        Accept: 'application/vnd.github+json',
      },
      signal: controller.signal,
    });

    if (!res.ok) {
      return { status: 'error', currentVersion };
    }

    const data = (await res.json()) as GitHubReleaseResponse;
    if (!data || typeof data.tag_name !== 'string' || !data.tag_name.trim() || data.draft) {
      return { status: 'up_to_date', currentVersion };
    }

    const tagName = data.tag_name.trim();
    const version = normalizeVersionString(tagName);
    const apkAsset = findApkDownloadAsset(data.assets);
    const body = typeof data.body === 'string' ? data.body.trim() : '';
    const release: AppReleaseInfo = {
      tagName: tagName.startsWith('v') || tagName.startsWith('V') ? tagName : `v${version}`,
      version,
      title: (data.name || `Soundway v${version}`).trim(),
      body,
      notes: parseReleaseNotesLines(body),
      htmlUrl:
        typeof data.html_url === 'string' && data.html_url.startsWith('https://')
          ? data.html_url
          : 'https://github.com/FAIB-Creat/Sounway/releases/latest',
      publishedAt: typeof data.published_at === 'string' ? data.published_at : undefined,
      apkAsset,
    };

    if (isNewerVersion(tagName, currentVersion)) {
      return {
        status: 'update_available',
        currentVersion,
        release,
      };
    }

    return {
      status: 'up_to_date',
      currentVersion,
      release,
    };
  } catch {
    return { status: 'error', currentVersion };
  } finally {
    if (timer !== null) clearTimeout(timer);
    options?.signal?.removeEventListener('abort', onExternalAbort);
  }
}

export function isAndroidDeviceRuntime(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /android/i.test(navigator.userAgent || '');
}

function triggerAnchorDownload(href: string, fileName?: string): void {
  if (typeof document === 'undefined') return;
  const link = document.createElement('a');
  link.href = href;
  if (fileName) {
    link.download = fileName;
  }
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  window.setTimeout(() => {
    try {
      document.body.removeChild(link);
    } catch {
      // ignore
    }
  }, 400);
}

export async function downloadAndInstallReleaseApk(params: {
  release: AppReleaseInfo;
  onProgress: (percent: number) => void;
  signal?: AbortSignal;
}): Promise<{ mode: 'native_android_installer' | 'apk_blob' | 'direct_link' }> {
  const { release, onProgress, signal } = params;
  const targetUrl = release.apkAsset?.url || release.htmlUrl;
  const apkName = release.apkAsset?.name || `Soundway-v${release.version}.apk`;

  onProgress(4);

  if (
    Capacitor.isNativePlatform() &&
    Capacitor.getPlatform() === 'android' &&
    release.apkAsset?.url
  ) {
    let progressHandle: PluginListenerHandle | null = null;
    try {
      progressHandle = await SoundwayUpdater.addListener('downloadProgress', (payload) => {
        if (signal?.aborted) return;
        const pct = typeof payload?.percent === 'number' ? payload.percent : 0;
        onProgress(Math.max(0, Math.min(100, Math.round(pct))));
      });

      await SoundwayUpdater.downloadAndInstallApk({
        url: release.apkAsset.url,
        fileName: apkName,
      });

      if (!signal?.aborted) {
        onProgress(100);
      }
      return { mode: 'native_android_installer' };
    } catch (err) {
      if (signal?.aborted) throw err;
      // Fallback cleanly to direct APK link if native plugin call encounters an unexpected issue
    } finally {
      if (progressHandle) {
        await progressHandle.remove().catch(() => {});
      }
    }
  }

  if (release.apkAsset?.url && !isAndroidDeviceRuntime()) {
    try {
      const response = await fetch(release.apkAsset.url, { signal });
      if (response.ok && response.body) {
        const totalHeader = Number(response.headers.get('content-length') || '0');
        const totalBytes = totalHeader > 0 ? totalHeader : release.apkAsset.size || 0;
        const reader = response.body.getReader();
        const chunks: BlobPart[] = [];
        let received = 0;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            chunks.push(new Uint8Array(value));
            received += value.byteLength;
            if (totalBytes > 0) {
              const pct = Math.min(99, Math.max(6, Math.round((received / totalBytes) * 100)));
              onProgress(pct);
            } else {
              onProgress(Math.min(92, Math.max(12, Math.round(12 + received / 180000))));
            }
          }
        }

        const blob = new Blob(chunks, {
          type: 'application/vnd.android.package-archive',
        });
        const blobUrl = URL.createObjectURL(blob);
        onProgress(100);
        triggerAnchorDownload(blobUrl, apkName);
        window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
        return { mode: 'apk_blob' };
      }
    } catch (err) {
      if (signal?.aborted) throw err;
      // Fallback gracefully when GitHub asset CDN blocks browser fetch CORS or runs natively
    }
  }

  // Smooth determinate progress ramp for native Android APK installer handoff or direct browser download
  for (const step of [22, 48, 74, 92, 100]) {
    if (signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }
    await new Promise((resolve) => window.setTimeout(resolve, 140));
    onProgress(step);
  }

  if (isAndroidDeviceRuntime() && release.apkAsset?.url) {
    // On Android WebView / Capacitor / mobile Chrome, navigating directly to the .apk asset triggers
    // the system download manager and Android Package Installer prompt directly.
    triggerAnchorDownload(release.apkAsset.url, apkName);
  } else {
    triggerAnchorDownload(targetUrl, release.apkAsset ? apkName : undefined);
  }

  return { mode: 'direct_link' };
}
