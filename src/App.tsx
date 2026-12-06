import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Headphones, Home, Library, Search } from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  backupPlaylistsToCloud,
  deleteCloudPlaylist,
  fetchCloudPlaylists,
  signInWithGoogle,
  signOutGoogle,
  subscribeAuth,
  testFirestoreConnection,
} from './firebase';
import { soundclubEngine, type EngineSnapshot } from './audio/soundclubEngine';
import { useAudioOutputDevice } from './hooks/useAudioOutputDevice';
import {
  appendRecommendationsToQueueTail,
  buildSmartAutoDjQueue,
  fetchBackendViralTikTok,
  fetchExploreEraOrGenre,
  fetchLiveViralCharts,
  fetchMultiPlatformCharts,
  fetchPersonalizedRecommendations,
  fetchSmartAutoDjExpansion,
  filterUnplayedTracks,
  getLastViralCacheMeta,
  isCleanQualityTrack,
  normalizeTitleDedupeKey,
  prefetchTracksInBackground,
  resolveNextQueueStep,
  resolvePrevQueueStep,
  resolveTrackPlayable,
  searchAllCatalogs,
  VIRAL_DATA_VERSION_STORAGE_KEY,
  type HomeEraId,
  type MultiPlatformChartsResult,
} from './services/musicCatalog';
import {
  extractLyricBoundaryTimes,
  fetchTrackLyrics,
  getCachedLyrics,
} from './services/lyricsService';
import {
  getRelatedGenreArtistsAndQueries,
  getTopPreferencesSummary,
  inferTrackSubVibe,
  readUserTasteProfile,
  recordTrackCompletionOrLike,
  recordTrackQuickSkip,
  type UserTasteProfile,
} from './services/preferences';
import type {
  ActiveTab,
  LyricsTextSize,
  MoodCategory,
  Playlist,
  RepeatMode,
  SleepTimerPreset,
  SoundEffectMode,
  Track,
} from './types/music';
import {
  addSearchHistoryItem,
  addTrackToPlaylist,
  computeSleepTimerVolumeFactor,
  createPlaylistEntry,
  deduplicateTracks,
  deletePlaylistById,
  mergePlaylists,
  removeSearchHistoryItem,
  removeTrackFromPlaylist,
  sortTracksForAutoDjMix,
} from './utils/musicHelpers';
import { ErrorBoundary } from './components/ErrorBoundary';
import { DynamicIsland } from './components/DynamicIsland';
import { HomeView } from './components/HomeView';
import { SearchView } from './components/SearchView';
import { LibraryView } from './components/LibraryView';
import { MiniPlayer } from './components/MiniPlayer';
import { FullPlayer } from './components/FullPlayer';
import { useAdaptiveGlowColor } from './components/TrackArtwork';

const EffectsModal = lazy(() =>
  import('./components/EffectsModal').then((m) => ({ default: m.EffectsModal }))
);
const ProfileModal = lazy(() =>
  import('./components/ProfileModal').then((m) => ({ default: m.ProfileModal }))
);
const AddToPlaylistModal = lazy(() =>
  import('./components/AddToPlaylistModal').then((m) => ({ default: m.AddToPlaylistModal }))
);
const PlayerSettingsSheet = lazy(() =>
  import('./components/PlayerSettingsSheet').then((m) => ({ default: m.PlayerSettingsSheet }))
);

const STORAGE_PLAYLISTS_KEY = 'soundclub_playlists_v1';
const STORAGE_HISTORY_KEY = 'soundclub_search_history_v1';
const STORAGE_LIKED_KEY = 'soundclub_liked_v1';
const STORAGE_TASTE_KEY = 'soundclub_user_taste_profile_v1';
const STORAGE_REPEAT_KEY = 'soundclub_repeat_mode_v1';
const STORAGE_LYRICS_SIZE_KEY = 'soundclub_lyrics_size_v1';

function readStoredRepeatMode(): RepeatMode {
  try {
    const raw = localStorage.getItem(STORAGE_REPEAT_KEY);
    if (raw === 'off' || raw === 'all' || raw === 'one') return raw;
  } catch {
    // ignore
  }
  return 'off';
}

function readStoredLyricsSize(): LyricsTextSize {
  try {
    const raw = localStorage.getItem(STORAGE_LYRICS_SIZE_KEY);
    if (raw === 'small' || raw === 'medium' || raw === 'large') return raw;
  } catch {
    // ignore
  }
  return 'medium';
}

function isLegacyOrBlockedTrack(track: unknown): boolean {
  if (!track || typeof track !== 'object') return true;
  const t = track as Partial<Track>;
  if (!t.id || !t.title) return true;
  if ((t.source as string) === 'audius' || String(t.id).startsWith('audius_')) return true;
  if (t.source !== 'local' && !isCleanQualityTrack(t as Track)) return true;
  return false;
}

function readStoredPlaylists(): Playlist[] {
  try {
    const raw = localStorage.getItem(STORAGE_PLAYLISTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((pl: Playlist) => ({
      ...pl,
      tracks: Array.isArray(pl.tracks)
        ? pl.tracks.filter((item) => !isLegacyOrBlockedTrack(item?.track))
        : [],
    }));
  } catch {
    return [];
  }
}

function readStoredHistory(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readStoredLiked(): Track[] {
  try {
    const raw = localStorage.getItem(STORAGE_LIKED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((t) => !isLegacyOrBlockedTrack(t))
      : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('beranda');
  const [selectedMood, setSelectedMood] = useState<MoodCategory>('Viral TikTok');

  const [homeTracks, setHomeTracks] = useState<Track[]>([]);
  const [isHomeLoading, setIsHomeLoading] = useState(true);

  const [youtubeTrendingTracks, setYoutubeTrendingTracks] = useState<Track[]>([]);
  const [crossPlatformHitTracks, setCrossPlatformHitTracks] = useState<Track[]>([]);

  const [userTaste, setUserTaste] = useState<UserTasteProfile>(readUserTasteProfile);
  const userTasteRef = useRef<UserTasteProfile>(userTaste);
  useEffect(() => {
    userTasteRef.current = userTaste;
  }, [userTaste]);

  const [personalizedTracks, setPersonalizedTracks] = useState<Track[]>([]);
  const [isPersonalizedLoading, setIsPersonalizedLoading] = useState(false);

  const [selectedEra, setSelectedEra] = useState<HomeEraId>('terkini_2026');
  const [eraTracks, setEraTracks] = useState<Track[]>([]);
  const [isEraLoading, setIsEraLoading] = useState(false);

  const [queue, setQueue] = useState<Track[]>([]);
  const queueRef = useRef<Track[]>([]);
  const currentQueueIndexRef = useRef<number>(0);
  const queueContextIdRef = useRef<number>(0);
  const queueTopUpInFlightRef = useRef<boolean>(false);

  const syncQueue = useCallback((nextQueue: Track[]) => {
    queueRef.current = nextQueue;
    setQueue(nextQueue);
  }, []);

  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const currentTrackRef = useRef<Track | null>(null);
  useEffect(() => {
    currentTrackRef.current = currentTrack;
  }, [currentTrack]);

  // Keep refs of Home/Viral/CrossPlatform/Personalized pools for synchronous Smart Auto-DJ enrichment
  const homeTracksRef = useRef<Track[]>(homeTracks);
  const viralTracksRef = useRef<Track[]>(youtubeTrendingTracks);
  const personalizedTracksRef = useRef<Track[]>(personalizedTracks);
  useEffect(() => {
    homeTracksRef.current = homeTracks;
  }, [homeTracks]);
  useEffect(() => {
    viralTracksRef.current = deduplicateTracks([
      ...youtubeTrendingTracks,
      ...crossPlatformHitTracks,
    ]);
  }, [youtubeTrendingTracks, crossPlatformHitTracks]);
  useEffect(() => {
    personalizedTracksRef.current = personalizedTracks;
  }, [personalizedTracks]);

  const queueIsCustomPlaylistRef = useRef(false);
  const historyStackRef = useRef<Track[]>([]);
  const playedTrackIdsRef = useRef<Set<string>>(new Set());
  const playedNormalizedTitlesRef = useRef<Set<string>>(new Set());
  const playSessionRef = useRef<{
    trackId: string;
    maxSec: number;
    duration: number;
    credited: boolean;
    penalized: boolean;
    ready: boolean;
  }>({
    trackId: '',
    maxSec: 0,
    duration: 0,
    credited: false,
    penalized: false,
    ready: false,
  });

  // Purge all legacy soundclub_ localStorage caches on startup (preserving user data & server version key)
  useEffect(() => {
    try {
      const preservedUserKeys = new Set([
        STORAGE_PLAYLISTS_KEY,
        STORAGE_HISTORY_KEY,
        STORAGE_LIKED_KEY,
        STORAGE_TASTE_KEY,
        VIRAL_DATA_VERSION_STORAGE_KEY,
      ]);
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (
          key &&
          key.startsWith('soundclub_') &&
          !preservedUserKeys.has(key) &&
          !key.startsWith('soundclub_lyrics_')
        ) {
          keysToRemove.push(key);
        }
      }
      for (const k of keysToRemove) {
        localStorage.removeItem(k);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const selectedMoodRef = useRef<MoodCategory>(selectedMood);
  useEffect(() => {
    selectedMoodRef.current = selectedMood;
  }, [selectedMood]);

  const applyMultiPlatformCharts = useCallback((multi: MultiPlatformChartsResult) => {
    if (multi.crossPlatformHits.length > 0) {
      setCrossPlatformHitTracks(multi.crossPlatformHits);
    }
  }, []);

  // Load Beranda Viral TikTok chart directly from backend Express (/api/viral-tiktok, 2h server cache)
  // and automatically refresh when server cache expires or tab returns after 2+ hours
  useEffect(() => {
    let active = true;
    const refreshBerandaCharts = () => {
      fetchBackendViralTikTok()
        .then((viralTracks) => {
          if (!active || viralTracks.length === 0) return;
          setYoutubeTrendingTracks(viralTracks);
          if (selectedMoodRef.current === 'Viral TikTok') {
            setHomeTracks(viralTracks);
            if (!currentTrackRef.current) {
              currentQueueIndexRef.current = 0;
              syncQueue(viralTracks);
            }
            prefetchTracksInBackground(viralTracks.slice(0, 3));
          }
        })
        .catch(() => {})
        .finally(() => {
          if (active && selectedMoodRef.current === 'Viral TikTok') {
            setIsHomeLoading(false);
          }
        });

      fetchMultiPlatformCharts()
        .then((multi) => {
          if (active) {
            applyMultiPlatformCharts(multi);
          }
        })
        .catch(() => {});
    };

    refreshBerandaCharts();

    const handleVisibilityOrTimer = () => {
      if (document.visibilityState === 'hidden') return;
      const meta = getLastViralCacheMeta();
      if (meta && Date.now() >= meta.expiresAt) {
        refreshBerandaCharts();
      }
    };

    const intervalId = window.setInterval(() => {
      const meta = getLastViralCacheMeta();
      if (meta && Date.now() >= meta.expiresAt) {
        refreshBerandaCharts();
      }
    }, 5 * 60 * 1000);
    document.addEventListener('visibilitychange', handleVisibilityOrTimer);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityOrTimer);
    };
  }, [applyMultiPlatformCharts, syncQueue]);

  // Fetch mood chart for Speed Dial 3x3 when switching mood filter tabs
  useEffect(() => {
    let active = true;
    if (selectedMood === 'Viral TikTok') {
      if (youtubeTrendingTracks.length > 0) {
        setHomeTracks(youtubeTrendingTracks);
        if (!currentTrackRef.current) {
          currentQueueIndexRef.current = 0;
          syncQueue(youtubeTrendingTracks);
        }
        setIsHomeLoading(false);
        return () => {
          active = false;
        };
      }
    }
    setIsHomeLoading(true);
    fetchLiveViralCharts(selectedMood)
      .then((tracks) => {
        if (active && tracks.length > 0) {
          setHomeTracks(tracks);
          if (selectedMood === 'Viral TikTok') {
            setYoutubeTrendingTracks(tracks);
          }
          if (!currentTrackRef.current) {
            currentQueueIndexRef.current = 0;
            syncQueue(tracks);
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsHomeLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedMood, syncQueue, youtubeTrendingTracks]);

  // Personalized recommendations driven by real-time UserTasteProfile (+5 / -3 scoring)
  const prefSummary = useMemo(() => getTopPreferencesSummary(userTaste), [userTaste]);
  const prefKey = `${prefSummary.topArtists.join(',')}::${prefSummary.topGenre}::${prefSummary.preferredRegion}`;

  useEffect(() => {
    let active = true;
    setIsPersonalizedLoading(true);
    const excludeIds = new Set(homeTracks.slice(0, 9).map((t) => t.id));
    fetchPersonalizedRecommendations(
      prefSummary.topArtists,
      prefSummary.topGenre,
      excludeIds,
      prefSummary.preferredRegion
    )
      .then((tracks) => {
        if (active && tracks.length > 0) {
          setPersonalizedTracks(tracks);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsPersonalizedLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefKey]);

  const personalizedSubtitle = useMemo(() => {
    if (!prefSummary.hasHistory) {
      return 'Pilihan populer Indonesia & global untukmu';
    }
    const artistText = prefSummary.topArtists.slice(0, 2).join(', ');
    return `Berdasarkan ${artistText} · ${prefSummary.topGenre}`;
  }, [prefSummary]);

  // Explore Era & Genre section loader
  useEffect(() => {
    let active = true;
    setIsEraLoading(true);
    fetchExploreEraOrGenre(selectedEra)
      .then((tracks) => {
        if (active && tracks.length > 0) {
          setEraTracks(tracks);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsEraLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedEra]);

  const [fullPlayerOpen, setFullPlayerOpen] = useState(false);
  const [trackTransitionDir, setTrackTransitionDir] = useState<1 | -1>(1);

  const [engineState, setEngineState] = useState<EngineSnapshot>({
    isPlaying: false,
    isLoading: false,
    currentTime: 0,
    duration: 0,
    effect: 'original',
    deviceStatus: {
      twsConnected: false,
      deviceLabel: 'Speaker Perangkat',
      eightDActive: false,
    },
    usingFallbackSynth: false,
    masterVolume: 1,
    nightComfortActive: false,
    autoSkipIntroOutro: true,
    autoDjMixActive: false,
    smartHookActive: false,
    smartHookRemainingSec: null,
  });

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Track[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>(readStoredHistory);

  // Playlists, Liked Songs & Modals
  const [playlists, setPlaylists] = useState<Playlist[]>(readStoredPlaylists);
  const [likedTracks, setLikedTracks] = useState<Track[]>(readStoredLiked);
  const likedTracksRef = useRef<Track[]>(likedTracks);
  useEffect(() => {
    likedTracksRef.current = likedTracks;
  }, [likedTracks]);
  const [trackToSave, setTrackToSave] = useState<Track | null>(null);
  const [effectsOpen, setEffectsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [playerSettingsOpen, setPlayerSettingsOpen] = useState(false);
  const [playerSettingsTab, setPlayerSettingsTab] = useState<'settings' | 'sleep'>('settings');

  // Repeat, Lyric Size & Sleep Timer state
  const [repeatMode, setRepeatMode] = useState<RepeatMode>(readStoredRepeatMode);
  const repeatModeRef = useRef<RepeatMode>(repeatMode);
  useEffect(() => {
    repeatModeRef.current = repeatMode;
    try {
      localStorage.setItem(STORAGE_REPEAT_KEY, repeatMode);
    } catch {
      // ignore
    }
  }, [repeatMode]);

  const [lyricsTextSize, setLyricsTextSize] = useState<LyricsTextSize>(readStoredLyricsSize);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LYRICS_SIZE_KEY, lyricsTextSize);
    } catch {
      // ignore
    }
  }, [lyricsTextSize]);

  const [sleepTimerState, setSleepTimerState] = useState<{
    preset: SleepTimerPreset;
    totalMs: number;
    endsAtMs: number;
    remainingMs: number;
  } | null>(null);
  const sleepTimerRef = useRef(sleepTimerState);
  useEffect(() => {
    sleepTimerRef.current = sleepTimerState;
  }, [sleepTimerState]);

  const engineDurationRef = useRef(0);
  useEffect(() => {
    engineDurationRef.current = engineState.duration;
  }, [engineState.duration]);

  // Optional Google Auth & Backup
  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [audioToast, setAudioToast] = useState<string | null>(null);
  const audioToastTimerRef = useRef<number | null>(null);
  const audioOutputDevice = useAudioOutputDevice();

  const showAudioToast = useCallback((message: string) => {
    setAudioToast(message);
    if (audioToastTimerRef.current !== null) {
      window.clearTimeout(audioToastTimerRef.current);
    }
    audioToastTimerRef.current = window.setTimeout(() => {
      audioToastTimerRef.current = null;
      setAudioToast(null);
    }, 3600);
  }, []);

  const handleToggleEightD = useCallback(() => {
    const res = soundclubEngine.toggleEightD();
    if (res.blockedByNoTws) {
      showAudioToast(
        'Hubungkan TWS atau headset terlebih dahulu untuk menikmati efek 8D Audio.'
      );
    }
  }, [showAudioToast]);

  const handleCycleRepeat = useCallback(() => {
    setRepeatMode((prev) => {
      const next: RepeatMode = prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off';
      if (next === 'all') showAudioToast('Repeat All · Putar antrean berulang');
      else if (next === 'one') showAudioToast('Repeat One · Ulangi lagu ini');
      else showAudioToast('Repeat dimatikan');
      return next;
    });
  }, [showAudioToast]);

  const handleToggleSmartHook = useCallback(() => {
    const next = !engineState.smartHookActive;
    soundclubEngine.setSmartHookEnabled(next);
    showAudioToast(
      next
        ? 'Putar Reff Saja aktif · Sorotan 35 detik tiap lagu'
        : 'Mode Putar Reff Saja dimatikan'
    );
  }, [engineState.smartHookActive, showAudioToast]);

  const handleSelectSleepTimer = useCallback(
    (preset: SleepTimerPreset) => {
      soundclubEngine.setSleepFadeFactor(1);
      if (preset === 'end_of_track') {
        const curDur =
          engineDurationRef.current > 0
            ? engineDurationRef.current
            : currentTrackRef.current?.duration || 210;
        const curTime = soundclubEngine.getLiveLyricsClock().time;
        const remMs = Math.max(5000, (curDur - curTime) * 1000);
        setSleepTimerState({
          preset: 'end_of_track',
          totalMs: remMs,
          endsAtMs: 0,
          remainingMs: remMs,
        });
        showAudioToast('Sleep Timer · Berhenti di akhir lagu ini');
        return;
      }
      const totalMs = preset * 60 * 1000;
      setSleepTimerState({
        preset,
        totalMs,
        endsAtMs: Date.now() + totalMs,
        remainingMs: totalMs,
      });
      showAudioToast(`Sleep Timer diatur ke ${preset} menit`);
    },
    [showAudioToast]
  );

  const handleCancelSleepTimer = useCallback(() => {
    setSleepTimerState(null);
    soundclubEngine.setSleepFadeFactor(1);
    showAudioToast('Sleep Timer dimatikan');
  }, [showAudioToast]);

  // 250ms Sleep Timer ticker + smooth 15-second gentle fade-out
  useEffect(() => {
    if (!sleepTimerState) {
      soundclubEngine.setSleepFadeFactor(1);
      return;
    }

    const tickSleep = () => {
      const active = sleepTimerRef.current;
      if (!active) return;

      if (active.preset === 'end_of_track') {
        const curDur =
          engineDurationRef.current > 0
            ? engineDurationRef.current
            : currentTrackRef.current?.duration || 210;
        const curTime = soundclubEngine.getLiveLyricsClock().time;
        const remMs = Math.max(0, (curDur - curTime) * 1000);
        soundclubEngine.setSleepFadeFactor(computeSleepTimerVolumeFactor(remMs, 15000));
        setSleepTimerState((prev) =>
          prev && prev.preset === 'end_of_track'
            ? { ...prev, remainingMs: remMs, totalMs: Math.max(prev.totalMs, remMs) }
            : prev
        );
        return;
      }

      const remMs = Math.max(0, active.endsAtMs - Date.now());
      if (remMs <= 0) {
        soundclubEngine.pausePlayback();
        soundclubEngine.setSleepFadeFactor(1);
        setSleepTimerState(null);
        showAudioToast('Sleep Timer selesai · Musik dijeda');
        return;
      }
      soundclubEngine.setSleepFadeFactor(computeSleepTimerVolumeFactor(remMs, 15000));
      setSleepTimerState((prev) =>
        prev && prev.preset !== 'end_of_track' ? { ...prev, remainingMs: remMs } : prev
      );
    };

    tickSleep();
    const timerId = window.setInterval(tickSleep, 250);
    return () => window.clearInterval(timerId);
  }, [Boolean(sleepTimerState), showAudioToast]);

  const sleepTimerLabel = useMemo(() => {
    if (!sleepTimerState) return null;
    if (sleepTimerState.preset === 'end_of_track') return 'Akhir Lagu';
    const totalSec = Math.max(0, Math.ceil(sleepTimerState.remainingMs / 1000));
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }, [sleepTimerState]);

  const playbackTokenRef = useRef(0);
  const playAbortControllerRef = useRef<AbortController | null>(null);
  const skipDebounceTimerRef = useRef<number | null>(null);
  const lastTrackDispatchAtRef = useRef(0);
  const mainScrollRef = useRef<HTMLElement | null>(null);
  const playlistsRef = useRef<Playlist[]>(playlists);
  useEffect(() => {
    playlistsRef.current = playlists;
  }, [playlists]);

  useEffect(() => {
    return () => {
      if (skipDebounceTimerRef.current !== null) {
        window.clearTimeout(skipDebounceTimerRef.current);
      }
      if (audioToastTimerRef.current !== null) {
        window.clearTimeout(audioToastTimerRef.current);
      }
      playAbortControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    mainScrollRef.current?.scrollTo({ top: 0 });
  }, [activeTab]);

  // Subscribe to Web Audio Engine & TWS auto-disable notifications
  useEffect(() => {
    const unsubEngine = soundclubEngine.subscribe(setEngineState);
    const unsubAutoDisable = soundclubEngine.subscribeEightDAutoDisable((msg) => {
      showAudioToast(msg);
    });
    return () => {
      unsubEngine();
      unsubAutoDisable();
    };
  }, [showAudioToast]);

  // Sync real-time useAudioOutputDevice status with soundclubEngine
  useEffect(() => {
    soundclubEngine.syncDetectedAudioDevice({
      isHeadsetConnected: audioOutputDevice.isHeadsetConnected,
      deviceLabel: audioOutputDevice.deviceLabel,
      outputCount: audioOutputDevice.outputCount,
      hasHiddenLabels: audioOutputDevice.hasHiddenLabels,
    });
  }, [
    audioOutputDevice.isHeadsetConnected,
    audioOutputDevice.deviceLabel,
    audioOutputDevice.outputCount,
    audioOutputDevice.hasHiddenLabels,
  ]);

  // Persist playlists, liked songs, & search history in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PLAYLISTS_KEY, JSON.stringify(playlists));
    } catch {
      // ignore storage quota errors
    }
  }, [playlists]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LIKED_KEY, JSON.stringify(likedTracks));
    } catch {
      // ignore
    }
  }, [likedTracks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(searchHistory));
    } catch {
      // ignore
    }
  }, [searchHistory]);

  // Optional Firebase Auth + connection test
  useEffect(() => {
    void testFirestoreConnection();
    const unsub = subscribeAuth(async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          const cloud = await fetchCloudPlaylists(nextUser.uid);
          if (cloud.length > 0) {
            setPlaylists((prev) => mergePlaylists(prev, cloud));
          }
        } catch {
          // Non-blocking if offline or permission issue
        }
      }
    });
    return unsub;
  }, []);

  const likedTrackIds = useMemo(
    () => new Set(likedTracks.map((t) => t.id)),
    [likedTracks]
  );

  // Real-time >70% completion detector -> awards +5 points to artist, genre, region & active sound effect
  useEffect(() => {
    if (!currentTrack) return;
    const session = playSessionRef.current;
    if (session.trackId !== currentTrack.id) return;

    session.maxSec = Math.max(session.maxSec, engineState.currentTime || 0);
    const effectiveDur =
      engineState.duration > 10 ? engineState.duration : currentTrack.duration || 210;
    session.duration = effectiveDur;

    if (!engineState.isLoading && (engineState.isPlaying || engineState.currentTime > 0.3)) {
      session.ready = true;
    }

    if (!session.credited && effectiveDur > 20 && session.maxSec / effectiveDur > 0.7) {
      session.credited = true;
      setUserTaste(recordTrackCompletionOrLike(currentTrack, engineState.effect));
    }
  }, [
    currentTrack,
    engineState.currentTime,
    engineState.duration,
    engineState.isLoading,
    engineState.isPlaying,
    engineState.effect,
  ]);

  const handleToggleLike = useCallback(
    (track: Track) => {
      const wasLiked = likedTracks.some((t) => t.id === track.id);
      setLikedTracks((prev) => {
        const exists = prev.some((t) => t.id === track.id);
        if (exists) {
          return prev.filter((t) => t.id !== track.id);
        }
        return [track, ...prev];
      });
      if (!wasLiked) {
        setUserTaste(recordTrackCompletionOrLike(track, engineState.effect));
      }
    },
    [likedTracks, engineState.effect]
  );

  const topUpQueueTailInBackground = useCallback(
    (seedTrack: Track, contextId: number) => {
      if (queueIsCustomPlaylistRef.current || queueTopUpInFlightRef.current) return;
      queueTopUpInFlightRef.current = true;

      void fetchSmartAutoDjExpansion(seedTrack, userTasteRef.current, queueRef.current, {
        playedTrackIds: playedTrackIdsRef.current,
        playedNormalizedTitles: playedNormalizedTitlesRef.current,
        likedTracks: likedTracksRef.current,
      })
        .then((expanded) => {
          if (contextId !== queueContextIdRef.current || expanded.length <= 1) return;
          const seedSubVibe = inferTrackSubVibe(seedTrack);
          const curUpcoming = queueRef.current.slice(1);
          const matchingSubVibeCount = curUpcoming.filter(
            (t) => inferTrackSubVibe(t) === seedSubVibe
          ).length;

          if (
            currentTrackRef.current?.id === seedTrack.id &&
            currentQueueIndexRef.current === 0 &&
            matchingSubVibeCount < 4
          ) {
            const upcomingList = engineState.autoDjMixActive
              ? sortTracksForAutoDjMix(seedTrack, expanded.slice(1))
              : expanded.slice(1);
            syncQueue([seedTrack, ...upcomingList]);
            return;
          }

          const appendedQueue = appendRecommendationsToQueueTail(
            queueRef.current,
            expanded.slice(1),
            {
              playedTrackIds: playedTrackIdsRef.current,
              playedNormalizedTitles: playedNormalizedTitlesRef.current,
            }
          );
          if (appendedQueue !== queueRef.current) {
            syncQueue(appendedQueue);
          }
        })
        .catch(() => {})
        .finally(() => {
          if (contextId === queueContextIdRef.current) {
            queueTopUpInFlightRef.current = false;
          }
        });
    },
    [engineState.autoDjMixActive, syncQueue]
  );

  const startLockedTrackPlayback = useCallback(
    (
      track: Track,
      effectOverride?: SoundEffectMode,
      debounceMs = 0,
      options?: {
        transitionMode?: 'manual' | 'auto_crossfade';
        direction?: 1 | -1;
      }
    ) => {
      // Evaluate quick-skip penalty (-3 points) only if previous track actually started playing
      const prevTrack = currentTrackRef.current;
      const prevSession = playSessionRef.current;
      if (
        prevTrack &&
        prevSession.trackId === prevTrack.id &&
        !prevSession.credited &&
        !prevSession.penalized &&
        prevSession.ready &&
        prevSession.maxSec >= 0.4 &&
        prevSession.maxSec < 15
      ) {
        prevSession.penalized = true;
        setUserTaste(recordTrackQuickSkip(prevTrack));
      }

      if (prevTrack && prevTrack.id !== track.id) {
        historyStackRef.current = [...historyStackRef.current.slice(-19), prevTrack];
        playedTrackIdsRef.current.add(prevTrack.id);
        const prevTitleKey = normalizeTitleDedupeKey(prevTrack.title, prevTrack.artist);
        if (prevTitleKey) playedNormalizedTitlesRef.current.add(prevTitleKey);
      }

      playedTrackIdsRef.current.add(track.id);
      const currentTitleKey = normalizeTitleDedupeKey(track.title, track.artist);
      if (currentTitleKey) {
        playedNormalizedTitlesRef.current.add(currentTitleKey);
      }

      // 1. Atomic Playback Lock & Cancellation:
      //    - Clear pending skip debounce timer
      //    - Advance global playbackTokenRef
      //    - Abort all previous stream fetch requests
      //    - Apply smooth audio transition (2.5s auto crossfade vs 120ms micro-fade out + 250ms attack fade-in)
      if (skipDebounceTimerRef.current !== null) {
        window.clearTimeout(skipDebounceTimerRef.current);
        skipDebounceTimerRef.current = null;
      }
      const token = ++playbackTokenRef.current;
      playAbortControllerRef.current?.abort();
      const controller = new AbortController();
      playAbortControllerRef.current = controller;

      const resolvedEffect = effectOverride ?? track.preferredEffect;
      playSessionRef.current = {
        trackId: track.id,
        maxSec: 0,
        duration: track.duration || 210,
        credited: false,
        penalized: false,
        ready: false,
      };

      // Update UI immediately (title, artwork, adaptive background glow) on every click
      setTrackTransitionDir(options?.direction ?? 1);
      currentTrackRef.current = track;
      setCurrentTrack(track);
      if (options?.transitionMode === 'auto_crossfade') {
        soundclubEngine.prepareAutoCrossfade(track, token, resolvedEffect);
      } else {
        soundclubEngine.prepareUiForPendingTrack(track, token, resolvedEffect);
      }

      const executeResolveAndPlay = async () => {
        if (controller.signal.aborted || token !== playbackTokenRef.current) return;

        // Forward cached or live-fetched word-level lyrics boundary times & lock stream duration to lyricTrackDuration
        const cachedLyrics = getCachedLyrics(track.title, track.artist);
        let lockedLyricDuration =
          cachedLyrics?.matchedDuration && cachedLyrics.matchedDuration > 20
            ? cachedLyrics.matchedDuration
            : 0;
        let lyricsReadyPromise: Promise<number> | null = null;
        if (cachedLyrics && cachedLyrics.syncedLines.length > 0) {
          soundclubEngine.setTrackLyricBounds(
            track.id,
            extractLyricBoundaryTimes(cachedLyrics),
            token,
            cachedLyrics.syncedLines
          );
        } else {
          lyricsReadyPromise = fetchTrackLyrics(
            track.title,
            track.artist,
            controller.signal,
            track.duration
          )
            .then((res) => {
              if (!controller.signal.aborted && token === playbackTokenRef.current) {
                soundclubEngine.setTrackLyricBounds(
                  track.id,
                  extractLyricBoundaryTimes(res),
                  token,
                  res.syncedLines
                );
                if (res.matchedDuration && res.matchedDuration > 20) {
                  lockedLyricDuration = res.matchedDuration;
                  return res.matchedDuration;
                }
              }
              return 0;
            })
            .catch(() => 0);
        }

        try {
          if (!lockedLyricDuration && lyricsReadyPromise) {
            const fastDur = await Promise.race([
              lyricsReadyPromise,
              new Promise<number>((resolve) => window.setTimeout(() => resolve(0), 380)),
            ]);
            if (controller.signal.aborted || token !== playbackTokenRef.current) return;
            if (fastDur > 20) lockedLyricDuration = fastDur;
          }

          const durationLockedTrack =
            lockedLyricDuration > 20 ? { ...track, duration: lockedLyricDuration } : track;
          const resolved = await resolveTrackPlayable(durationLockedTrack, controller.signal);
          if (controller.signal.aborted || token !== playbackTokenRef.current) return;
          currentTrackRef.current = resolved;
          setCurrentTrack(resolved);
          await soundclubEngine.playTrack(resolved, resolvedEffect, token);
        } catch (err) {
          if (
            controller.signal.aborted ||
            token !== playbackTokenRef.current ||
            (err instanceof DOMException && err.name === 'AbortError')
          ) {
            return;
          }
          await soundclubEngine.playTrack(track, resolvedEffect, token);
        }
      };

      // 2. Smart Debounce (250ms) on rapid skip / spam tap
      if (debounceMs > 0) {
        skipDebounceTimerRef.current = window.setTimeout(() => {
          skipDebounceTimerRef.current = null;
          void executeResolveAndPlay();
        }, debounceMs);
      } else {
        void executeResolveAndPlay();
      }
    },
    []
  );

  const handlePlayTrack = useCallback(
    async (
      track: Track,
      nextQueue?: Track[],
      effectOverride?: SoundEffectMode,
      isCustomPlaylist = false
    ) => {
      // Zero-cancel guard: if user taps the currently loaded/loading track, toggle play/pause cleanly
      if (currentTrackRef.current?.id === track.id) {
        if (skipDebounceTimerRef.current === null && soundclubEngine.isTrackLoading(track.id)) {
          return;
        }
        if (soundclubEngine.hasActiveSourceForTrack(track.id)) {
          if (effectOverride) {
            soundclubEngine.setEffect(effectOverride);
          }
          soundclubEngine.togglePlayPause();
          return;
        }
      }

      const now = Date.now();
      const isRapidTap = now - lastTrackDispatchAtRef.current < 250;
      lastTrackDispatchAtRef.current = now;

      queueContextIdRef.current += 1;
      queueTopUpInFlightRef.current = false;
      queueIsCustomPlaylistRef.current = Boolean(isCustomPlaylist);

      if (isCustomPlaylist) {
        const playlistQueue = deduplicateTracks(
          nextQueue && nextQueue.length > 0 ? nextQueue : [track]
        );
        const startIdx = playlistQueue.findIndex((t) => t.id === track.id);
        currentQueueIndexRef.current = startIdx >= 0 ? startIdx : 0;
        syncQueue(playlistQueue);
      } else {
        const rawPool = [
          ...(nextQueue && nextQueue.length > 0 ? nextQueue : []),
          ...personalizedTracksRef.current,
          ...viralTracksRef.current,
          ...homeTracksRef.current,
        ];
        const smartQueueRaw = buildSmartAutoDjQueue(track, rawPool, userTasteRef.current, {
          isCustomPlaylist: false,
          playedTrackIds: playedTrackIdsRef.current,
          playedNormalizedTitles: playedNormalizedTitlesRef.current,
          likedTracks: likedTracksRef.current,
          maxUpcoming: 15,
        });
        const smartQueue = engineState.autoDjMixActive
          ? [track, ...sortTracksForAutoDjMix(track, smartQueueRaw.slice(1))]
          : smartQueueRaw;
        currentQueueIndexRef.current = 0;
        syncQueue(smartQueue);

        const seedSubVibe = inferTrackSubVibe(track);
        const matchingSubVibeCount = smartQueue
          .slice(1)
          .filter((t) => inferTrackSubVibe(t) === seedSubVibe).length;
        const hasEnoughRadioQueries =
          getRelatedGenreArtistsAndQueries(track, userTasteRef.current, likedTracksRef.current)
            .length > 0;

        if (smartQueue.length - 1 < 6 || (hasEnoughRadioQueries && matchingSubVibeCount < 4)) {
          topUpQueueTailInBackground(track, queueContextIdRef.current);
        }
      }

      startLockedTrackPlayback(track, effectOverride, isRapidTap ? 250 : 0, {
        transitionMode: 'manual',
        direction: 1,
      });
    },
    [engineState.autoDjMixActive, startLockedTrackPlayback, syncQueue, topUpQueueTailInBackground]
  );

  // Smart Background Pre-Fetch: only runs after active track finishes loading and is playing cleanly
  useEffect(() => {
    if (!currentTrack || !engineState.isPlaying || engineState.isLoading) return;
    const candidates: Track[] = [];
    const upcomingPool = queueIsCustomPlaylistRef.current
      ? queue
      : filterUnplayedTracks(
          currentTrack,
          queue,
          playedTrackIdsRef.current,
          playedNormalizedTitlesRef.current
        );

    if (upcomingPool.length > 0) {
      const idx = queue.findIndex((t) => t.id === currentTrack.id);
      const nextRaw = idx >= 0 && queue[idx + 1] ? queue[idx + 1] : upcomingPool[0];
      const nextTrack =
        nextRaw &&
        nextRaw.id !== currentTrack.id &&
        (queueIsCustomPlaylistRef.current ||
          filterUnplayedTracks(
            currentTrack,
            [nextRaw],
            playedTrackIdsRef.current,
            playedNormalizedTitlesRef.current
          ).length > 0)
          ? nextRaw
          : upcomingPool[0];
      if (nextTrack && nextTrack.id !== currentTrack.id) {
        candidates.push(nextTrack);
      }
    }

    const screenList =
      activeTab === 'cari' && searchResults.length > 0
        ? searchResults
        : activeTab === 'beranda'
        ? homeTracks
        : queue;

    for (const item of screenList.slice(0, 4)) {
      if (
        item.id !== currentTrack.id &&
        !candidates.some((c) => c.id === item.id)
      ) {
        candidates.push(item);
      }
      if (candidates.length >= 4) break;
    }

    if (candidates.length > 0) {
      prefetchTracksInBackground(candidates);
      const upcomingFirst = candidates[0];
      if (upcomingFirst && !getCachedLyrics(upcomingFirst.title, upcomingFirst.artist)) {
        void fetchTrackLyrics(
          upcomingFirst.title,
          upcomingFirst.artist,
          undefined,
          upcomingFirst.duration
        ).catch(() => {});
      }
    }
  }, [
    currentTrack,
    engineState.isPlaying,
    engineState.isLoading,
    queue,
    activeTab,
    homeTracks,
    searchResults,
  ]);

  const handleTogglePlay = useCallback(() => {
    if (skipDebounceTimerRef.current !== null || soundclubEngine.isTrackLoading()) {
      return;
    }
    const activeTrack = currentTrackRef.current;
    if (soundclubEngine.hasActiveSourceForTrack(activeTrack?.id)) {
      soundclubEngine.togglePlayPause();
      return;
    }
    if (activeTrack) {
      void handlePlayTrack(
        activeTrack,
        queueRef.current,
        undefined,
        queueIsCustomPlaylistRef.current
      );
    }
  }, [handlePlayTrack]);

  const handleToggleAutoDjMix = useCallback(() => {
    const next = !engineState.autoDjMixActive;
    soundclubEngine.setAutoDjMixEnabled(next);
    if (next && currentTrackRef.current) {
      const current = currentTrackRef.current;
      const activeQueue = queueRef.current;
      const curIdx = currentQueueIndexRef.current;
      const prefix = curIdx >= 0 ? activeQueue.slice(0, curIdx + 1) : [current];
      const upcoming = curIdx >= 0 ? activeQueue.slice(curIdx + 1) : activeQueue;
      const candidatePool = filterUnplayedTracks(
        current,
        [
          ...upcoming,
          ...personalizedTracksRef.current,
          ...viralTracksRef.current,
          ...homeTracksRef.current,
          ...likedTracksRef.current,
        ],
        playedTrackIdsRef.current,
        playedNormalizedTitlesRef.current
      );
      const sortedUpcoming = sortTracksForAutoDjMix(current, candidatePool).slice(0, 18);
      if (sortedUpcoming.length > 0) {
        syncQueue([...prefix, ...sortedUpcoming]);
      }
    }
    showAudioToast(
      next
        ? 'Mix Lagu aktif · Antrean disesuaikan tempo & crossfade 4 detik'
        : 'Mode Mix Lagu dimatikan'
    );
  }, [engineState.autoDjMixActive, showAudioToast, syncQueue]);

  const handleNextTrack = useCallback(
    (fromAutoEnded = false) => {
      if (fromAutoEnded && sleepTimerRef.current?.preset === 'end_of_track') {
        soundclubEngine.pausePlayback();
        soundclubEngine.setSleepFadeFactor(1);
        setSleepTimerState(null);
        showAudioToast('Sleep Timer selesai · Musik dijeda');
        return;
      }

      if (fromAutoEnded && repeatModeRef.current === 'one') {
        soundclubEngine.restartCurrentTrack();
        return;
      }

      const activeQueue = queueRef.current;
      if (activeQueue.length === 0) return;

      if (
        fromAutoEnded &&
        repeatModeRef.current === 'off' &&
        queueIsCustomPlaylistRef.current &&
        currentQueueIndexRef.current >= activeQueue.length - 1
      ) {
        soundclubEngine.pausePlayback();
        return;
      }

      const step = resolveNextQueueStep({
        queue: activeQueue,
        currentTrack: currentTrackRef.current,
        currentIndex: currentQueueIndexRef.current,
        isCustomPlaylist: queueIsCustomPlaylistRef.current,
        fallbackPool: [
          ...personalizedTracksRef.current,
          ...viralTracksRef.current,
          ...homeTracksRef.current,
          ...likedTracksRef.current,
        ],
        playedTrackIds: playedTrackIdsRef.current,
        playedNormalizedTitles: playedNormalizedTitlesRef.current,
      });
      if (!step) return;

      if (step.appendedFallbackTracks && step.appendedFallbackTracks.length > 0) {
        syncQueue([...activeQueue, ...step.appendedFallbackTracks]);
      }

      if (step.didWrapReset && currentTrackRef.current) {
        playedTrackIdsRef.current = new Set([currentTrackRef.current.id]);
        const curKey = normalizeTitleDedupeKey(
          currentTrackRef.current.title,
          currentTrackRef.current.artist
        );
        playedNormalizedTitlesRef.current = curKey ? new Set([curKey]) : new Set();
      }

      currentQueueIndexRef.current = step.nextIndex;
      lastTrackDispatchAtRef.current = Date.now();
      startLockedTrackPlayback(
        step.nextTrack,
        step.nextTrack.preferredEffect,
        fromAutoEnded ? 0 : 250,
        {
          transitionMode: fromAutoEnded ? 'auto_crossfade' : 'manual',
          direction: 1,
        }
      );

      if (step.shouldTopUpTail) {
        topUpQueueTailInBackground(step.nextTrack, queueContextIdRef.current);
      }
    },
    [showAudioToast, startLockedTrackPlayback, syncQueue, topUpQueueTailInBackground]
  );

  const handlePrevTrack = useCallback(() => {
    const activeQueue = queueRef.current;
    if (activeQueue.length === 0) return;

    if (
      skipDebounceTimerRef.current === null &&
      soundclubEngine.getLiveLyricsClock().time > 4 &&
      currentTrackRef.current
    ) {
      soundclubEngine.seekTo(0);
      return;
    }

    const step = resolvePrevQueueStep({
      queue: activeQueue,
      currentTrack: currentTrackRef.current,
      currentIndex: currentQueueIndexRef.current,
    });

    if (step && !step.wasAtStart) {
      currentQueueIndexRef.current = step.prevIndex;
      lastTrackDispatchAtRef.current = Date.now();
      startLockedTrackPlayback(step.prevTrack, step.prevTrack.preferredEffect, 250, {
        transitionMode: 'manual',
        direction: -1,
      });
      return;
    }

    const lastFromHistory = historyStackRef.current.pop();
    if (lastFromHistory) {
      const idxInQ = activeQueue.findIndex((t) => t.id === lastFromHistory.id);
      if (idxInQ >= 0) {
        currentQueueIndexRef.current = idxInQ;
      }
      lastTrackDispatchAtRef.current = Date.now();
      startLockedTrackPlayback(
        lastFromHistory,
        lastFromHistory.preferredEffect,
        250,
        {
          transitionMode: 'manual',
          direction: -1,
        }
      );
      return;
    }

    if (step) {
      currentQueueIndexRef.current = step.prevIndex;
      lastTrackDispatchAtRef.current = Date.now();
      startLockedTrackPlayback(step.prevTrack, step.prevTrack.preferredEffect, 250, {
        transitionMode: 'manual',
        direction: -1,
      });
    }
  }, [startLockedTrackPlayback]);

  useEffect(() => {
    soundclubEngine.setOnEnded(() => handleNextTrack(true));
    return () => soundclubEngine.setOnEnded(null);
  }, [handleNextTrack]);

  const handleSearchSubmit = useCallback(async (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setSearchHistory((prev) => addSearchHistoryItem(prev, clean));
    setIsSearching(true);
    setHasSearched(true);
    try {
      const tracks = await searchAllCatalogs(clean);
      setSearchResults(tracks);
    } catch {
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  const handleClearSearch = useCallback(() => {
    setSearchQuery('');
    setSearchResults([]);
    setHasSearched(false);
    setIsSearching(false);
  }, []);

  const syncIfSignedIn = useCallback(
    async (updatedPlaylists: Playlist[]) => {
      if (!user) return;
      try {
        await backupPlaylistsToCloud(user.uid, updatedPlaylists);
      } catch {
        // Silent background backup; localStorage already saved
      }
    },
    [user]
  );

  const handleCreatePlaylist = useCallback(
    (name: string) => {
      const created = createPlaylistEntry(name);
      setPlaylists((prev) => {
        const next = [created, ...prev];
        void syncIfSignedIn(next);
        return next;
      });
    },
    [syncIfSignedIn]
  );

  const handleDeletePlaylist = useCallback(
    (playlistId: string) => {
      setPlaylists((prev) => deletePlaylistById(prev, playlistId));
      if (user) {
        void deleteCloudPlaylist(user.uid, playlistId).catch(() => {});
      }
    },
    [user]
  );

  const handleAddTrackToPlaylist = useCallback(
    (playlistId: string, track: Track, effect: SoundEffectMode) => {
      setPlaylists((prev) => {
        const next = addTrackToPlaylist(prev, playlistId, track, effect);
        void syncIfSignedIn(next);
        return next;
      });
    },
    [syncIfSignedIn]
  );

  const handleCreateAndAdd = useCallback(
    (playlistName: string, track: Track, effect: SoundEffectMode) => {
      const created = createPlaylistEntry(playlistName);
      setPlaylists((prev) => {
        const withPl = [created, ...prev];
        const next = addTrackToPlaylist(withPl, created.id, track, effect);
        void syncIfSignedIn(next);
        return next;
      });
    },
    [syncIfSignedIn]
  );

  const handleRemoveTrackFromPlaylist = useCallback(
    (playlistId: string, trackId: string) => {
      setPlaylists((prev) => {
        const next = removeTrackFromPlaylist(prev, playlistId, trackId);
        void syncIfSignedIn(next);
        return next;
      });
    },
    [syncIfSignedIn]
  );

  const handleSignIn = async () => {
    setAuthBusy(true);
    setSyncMessage(null);
    try {
      const signedInUser = await signInWithGoogle();
      const cloud = await fetchCloudPlaylists(signedInUser.uid);
      const mergedSnapshot = mergePlaylists(playlistsRef.current, cloud);
      setPlaylists(mergedSnapshot);
      await backupPlaylistsToCloud(signedInUser.uid, mergedSnapshot);
      setSyncMessage('Berhasil masuk & menyinkronkan playlist Anda.');
    } catch {
      setSyncMessage('Login dibatalkan atau popup diblokir browser.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOutGoogle();
      setSyncMessage('Anda keluar. Playlist lokal tetap aman di perangkat.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleBackupNow = async () => {
    if (!user) return;
    setAuthBusy(true);
    setSyncMessage(null);
    try {
      await backupPlaylistsToCloud(user.uid, playlists);
      setSyncMessage('Semua playlist berhasil dicadangkan ke akun Google Anda.');
    } catch {
      setSyncMessage('Gagal mencadangkan sementara. Data lokal tetap aman.');
    } finally {
      setAuthBusy(false);
    }
  };

  const progressPercent = useMemo(() => {
    if (!engineState.duration || engineState.duration <= 0) return 0;
    return (engineState.currentTime / engineState.duration) * 100;
  }, [engineState.currentTime, engineState.duration]);

  const activeGlowColor = useAdaptiveGlowColor(
    currentTrack?.artworkUrl,
    currentTrack?.fallbackColor || '#71717A'
  );

  return (
    <ErrorBoundary>
      <div className="relative h-[100dvh] w-full bg-[#0A0A0C] text-[#F4F4F5] flex flex-col overflow-hidden">
        {/* Adaptive Ambient Color Glow following currently playing cover with smooth cross-dissolve */}
        <AnimatePresence>
          <motion.div
            key={currentTrack ? activeGlowColor : 'idle-glow'}
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed inset-x-0 top-0 h-[380px] will-change-transform"
            style={{
              background: currentTrack
                ? `radial-gradient(ellipse 90% 72% at 50% -5%, ${activeGlowColor}54 0%, ${activeGlowColor}1F 46%, rgba(10, 10, 12, 0) 80%)`
                : 'radial-gradient(ellipse 75% 55% at 50% -10%, rgba(244, 244, 245, 0.06) 0%, rgba(10, 10, 12, 0) 75%)',
            }}
          />
        </AnimatePresence>
        {/* Top Interactive Dynamic Island */}
        <DynamicIsland
          currentTrack={currentTrack}
          isPlaying={engineState.isPlaying}
          isLoading={engineState.isLoading}
          effect={engineState.effect}
          deviceStatus={engineState.deviceStatus}
          glowColor={activeGlowColor}
          onTogglePlay={handleTogglePlay}
          onNext={() => handleNextTrack(false)}
          onSelectEffect={(eff) => soundclubEngine.setEffect(eff)}
          onToggleEightD={handleToggleEightD}
        />

        {/* Main Scrollable Content Area */}
        <main
          ref={mainScrollRef}
          className="flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden touch-pan-y overscroll-y-contain"
        >
          <div
            className={`relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-14 ${
              activeTab === 'beranda'
                ? currentTrack
                  ? 'pb-12'
                  : 'pb-0'
                : currentTrack
                ? 'pb-44'
                : 'pb-36'
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              {activeTab === 'beranda' && (
                <motion.div
                  key="tab-beranda"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="will-change-transform"
                >
                  <HomeView
                    selectedMood={selectedMood}
                    onSelectMood={setSelectedMood}
                    tracks={homeTracks}
                    youtubeTrendingTracks={youtubeTrendingTracks}
                    crossPlatformHitTracks={crossPlatformHitTracks}
                    personalizedTracks={personalizedTracks}
                    personalizedSubtitle={personalizedSubtitle}
                    isPersonalizedLoading={isPersonalizedLoading}
                    selectedEra={selectedEra}
                    onSelectEra={setSelectedEra}
                    eraTracks={eraTracks}
                    isEraLoading={isEraLoading}
                    currentTrack={currentTrack}
                    isPlaying={engineState.isPlaying}
                    isLoading={engineState.isLoading}
                    isHomeLoading={isHomeLoading}
                    effect={engineState.effect}
                    deviceStatus={engineState.deviceStatus}
                    user={user}
                    onPlayTrack={(track, list) => void handlePlayTrack(track, list)}
                    onTogglePlay={handleTogglePlay}
                    onOpenEffects={() => setEffectsOpen(true)}
                    onOpenProfile={() => setProfileOpen(true)}
                    onOpenFullPlayer={() => setFullPlayerOpen(true)}
                  />
                </motion.div>
              )}

              {activeTab === 'cari' && (
                <motion.div
                  key="tab-cari"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="will-change-transform"
                >
                  <SearchView
                    query={searchQuery}
                    onQueryChange={setSearchQuery}
                    onSearchSubmit={(q) => void handleSearchSubmit(q)}
                    onClearSearch={handleClearSearch}
                    results={searchResults}
                    viralTracks={youtubeTrendingTracks}
                    isSearching={isSearching}
                    hasSearched={hasSearched}
                    history={searchHistory}
                    onRemoveHistory={(term) =>
                      setSearchHistory((prev) => removeSearchHistoryItem(prev, term))
                    }
                    onClearHistory={() => setSearchHistory([])}
                    currentTrack={currentTrack}
                    isPlaying={engineState.isPlaying}
                    isLoading={engineState.isLoading}
                    likedTrackIds={likedTrackIds}
                    onToggleLike={handleToggleLike}
                    onPlayTrack={(track, list) => void handlePlayTrack(track, list)}
                    onTogglePlay={handleTogglePlay}
                    onOpenFullPlayer={() => setFullPlayerOpen(true)}
                    onSaveTrackToPlaylist={(track) => setTrackToSave(track)}
                  />
                </motion.div>
              )}

              {activeTab === 'koleksi' && (
                <motion.div
                  key="tab-koleksi"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="will-change-transform"
                >
                  <LibraryView
                    playlists={playlists}
                    likedTracks={likedTracks}
                    isSignedIn={Boolean(user)}
                    currentTrack={currentTrack}
                    isPlaying={engineState.isPlaying}
                    isLoading={engineState.isLoading}
                    onCreatePlaylist={handleCreatePlaylist}
                    onDeletePlaylist={handleDeletePlaylist}
                    onRemoveTrack={handleRemoveTrackFromPlaylist}
                    onToggleLike={handleToggleLike}
                    onTogglePlay={handleTogglePlay}
                    onOpenFullPlayer={() => setFullPlayerOpen(true)}
                    onPlayTrackWithEffect={(track, savedEffect, list, isCustomPlaylist) =>
                      void handlePlayTrack(track, list, savedEffect, Boolean(isCustomPlaylist))
                    }
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>

        {/* Bottom Persistent Mini-Player + 3-Tab Navigation Bar */}
        <div className="fixed bottom-0 left-0 right-0 z-40 pointer-events-none">
          {currentTrack && (
            <div className="max-w-lg mx-auto px-3 pb-2 pointer-events-auto">
              <MiniPlayer
                track={currentTrack}
                isPlaying={engineState.isPlaying}
                isLoading={engineState.isLoading}
                effect={engineState.effect}
                progressPercent={progressPercent}
                glowColor={activeGlowColor}
                onExpand={() => setFullPlayerOpen(true)}
                onTogglePlay={handleTogglePlay}
                onNext={() => handleNextTrack(false)}
              />
            </div>
          )}

          <nav
            aria-label="Navigasi utama"
            className="pointer-events-auto bg-[#0A0A0C]/92 backdrop-blur-xl border-t border-white/8 pb-[env(safe-area-inset-bottom)]"
          >
            <div className="max-w-lg mx-auto grid grid-cols-3 h-14">
              {(
                [
                  { id: 'beranda', label: 'Beranda', icon: Home },
                  { id: 'cari', label: 'Cari', icon: Search },
                  { id: 'koleksi', label: 'Koleksi', icon: Library },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex flex-col items-center justify-center gap-0.5 transition-colors ${
                      active ? 'text-[#F4F4F5]' : 'text-[#71717A] hover:text-[#A1A1AA]'
                    }`}
                  >
                    <Icon size={20} strokeWidth={active ? 2.2 : 1.7} />
                    <span className="text-[11px] font-medium tracking-tight">
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        </div>

        {/* Full Player Overlay */}
        <AnimatePresence>
          {fullPlayerOpen && currentTrack && (
            <FullPlayer
              track={currentTrack}
              transitionDirection={trackTransitionDir}
              isPlaying={engineState.isPlaying}
              isLoading={engineState.isLoading}
              currentTime={engineState.currentTime}
              duration={engineState.duration}
              effect={engineState.effect}
              deviceStatus={engineState.deviceStatus}
              isLiked={likedTrackIds.has(currentTrack.id)}
              repeatMode={repeatMode}
              lyricsTextSize={lyricsTextSize}
              autoDjMixActive={engineState.autoDjMixActive}
              smartHookActive={engineState.smartHookActive}
              smartHookRemainingSec={engineState.smartHookRemainingSec}
              sleepTimerLabel={sleepTimerLabel}
              onToggleLike={handleToggleLike}
              onToggleEightD={handleToggleEightD}
              onCycleRepeat={handleCycleRepeat}
              onToggleAutoDjMix={handleToggleAutoDjMix}
              onToggleSmartHook={handleToggleSmartHook}
              onOpenSettings={(tab = 'settings') => {
                setPlayerSettingsTab(tab);
                setPlayerSettingsOpen(true);
              }}
              onClose={() => setFullPlayerOpen(false)}
              onTogglePlay={handleTogglePlay}
              onNext={() => handleNextTrack(false)}
              onPrev={handlePrevTrack}
              onSeek={(sec) => soundclubEngine.seekTo(sec)}
              onSelectEffect={(eff) => soundclubEngine.setEffect(eff)}
              onSaveToPlaylist={(track) => setTrackToSave(track)}
            />
          )}
        </AnimatePresence>

        {/* Lazy-loaded Secondary Modals for smaller APK/initial JS bundle */}
        <Suspense fallback={null}>
          {playerSettingsOpen && currentTrack && (
            <PlayerSettingsSheet
              open={playerSettingsOpen}
              initialTab={playerSettingsTab}
              onClose={() => setPlayerSettingsOpen(false)}
              track={currentTrack}
              duration={engineState.duration}
              masterVolume={engineState.masterVolume}
              onChangeMasterVolume={(vol) => soundclubEngine.setMasterVolume(vol)}
              lyricsTextSize={lyricsTextSize}
              onChangeLyricsTextSize={setLyricsTextSize}
              nightComfortActive={engineState.nightComfortActive}
              onToggleNightComfort={(enabled) => soundclubEngine.setNightComfortMode(enabled)}
              autoSkipIntroOutro={engineState.autoSkipIntroOutro}
              onToggleAutoSkipIntroOutro={(enabled) =>
                soundclubEngine.setAutoSkipIntroOutroEnabled(enabled)
              }
              sleepTimer={
                sleepTimerState
                  ? {
                      preset: sleepTimerState.preset,
                      totalMs: sleepTimerState.totalMs,
                      remainingMs: sleepTimerState.remainingMs,
                    }
                  : null
              }
              onSelectSleepTimer={handleSelectSleepTimer}
              onCancelSleepTimer={handleCancelSleepTimer}
            />
          )}

          {effectsOpen && (
            <EffectsModal
              open={effectsOpen}
              onClose={() => setEffectsOpen(false)}
              effect={engineState.effect}
              onSelectEffect={(eff) => soundclubEngine.setEffect(eff)}
              deviceStatus={engineState.deviceStatus}
              onToggleEightD={handleToggleEightD}
              onToggleTwsDemo={(connected) => soundclubEngine.simulateTwsConnection(connected)}
            />
          )}

          {profileOpen && (
            <ProfileModal
              open={profileOpen}
              onClose={() => setProfileOpen(false)}
              user={user}
              authBusy={authBusy}
              syncMessage={syncMessage}
              playlistCount={playlists.length}
              onSignIn={() => void handleSignIn()}
              onSignOut={() => void handleSignOut()}
              onBackupNow={() => void handleBackupNow()}
            />
          )}

          {trackToSave && (
            <AddToPlaylistModal
              track={trackToSave}
              activeEffect={engineState.effect}
              playlists={playlists}
              onClose={() => setTrackToSave(null)}
              onAddTrack={handleAddTrackToPlaylist}
              onCreateAndAdd={handleCreateAndAdd}
            />
          )}
        </Suspense>

        {/* Floating Audio Device / 8D Gate Toast */}
        <AnimatePresence>
          {audioToast && (
            <motion.div
              key={audioToast}
              initial={{ opacity: 0, y: -14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              role="status"
              aria-live="polite"
              className="fixed top-16 left-0 right-0 z-[80] flex justify-center px-4 pointer-events-none"
            >
              <div className="pointer-events-auto max-w-sm w-auto rounded-2xl bg-zinc-900/95 backdrop-blur-2xl border border-white/15 px-4 py-2.5 shadow-[0_16px_40px_rgba(0,0,0,0.72)] flex items-center gap-2.5 text-xs font-medium text-[#F4F4F5]">
                <Headphones size={15} className="text-[#E4E4E7] shrink-0" aria-hidden="true" />
                <span className="leading-snug">{audioToast}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ErrorBoundary>
  );
}
