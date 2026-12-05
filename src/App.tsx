import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Home, Library, Search } from 'lucide-react';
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
import { STARTER_TRACKS_BY_MOOD } from './data/starterTracks';
import {
  buildSmartAutoDjQueue,
  fetchExploreEraOrGenre,
  fetchLiveViralCharts,
  fetchPersonalizedRecommendations,
  fetchSmartAutoDjExpansion,
  filterUnplayedTracks,
  normalizeTitleDedupeKey,
  prefetchTracksInBackground,
  resolveTrackPlayable,
  searchAllCatalogs,
  type HomeEraId,
} from './services/musicCatalog';
import {
  getTopPreferencesSummary,
  readUserTasteProfile,
  recordTrackCompletionOrLike,
  recordTrackQuickSkip,
  type UserTasteProfile,
} from './services/preferences';
import type {
  ActiveTab,
  MoodCategory,
  Playlist,
  SoundEffectMode,
  Track,
} from './types/music';
import {
  addSearchHistoryItem,
  addTrackToPlaylist,
  createPlaylistEntry,
  deletePlaylistById,
  mergePlaylists,
  removeSearchHistoryItem,
  removeTrackFromPlaylist,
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

const STORAGE_PLAYLISTS_KEY = 'soundclub_playlists_v1';
const STORAGE_HISTORY_KEY = 'soundclub_search_history_v1';
const STORAGE_LIKED_KEY = 'soundclub_liked_v1';

function readStoredPlaylists(): Playlist[] {
  try {
    const raw = localStorage.getItem(STORAGE_PLAYLISTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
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
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('beranda');
  const [selectedMood, setSelectedMood] = useState<MoodCategory>('Viral TikTok');

  const [homeTracks, setHomeTracks] = useState<Track[]>([]);
  const [isHomeLoading, setIsHomeLoading] = useState(true);

  const [viralHighlightTracks, setViralHighlightTracks] = useState<Track[]>([]);

  const [userTaste, setUserTaste] = useState<UserTasteProfile>(readUserTasteProfile);
  const userTasteRef = useRef<UserTasteProfile>(userTaste);
  useEffect(() => {
    userTasteRef.current = userTaste;
  }, [userTaste]);

  const [personalizedTracks, setPersonalizedTracks] = useState<Track[]>(
    STARTER_TRACKS_BY_MOOD['Senang'].slice(0, 6)
  );
  const [isPersonalizedLoading, setIsPersonalizedLoading] = useState(false);

  const [selectedEra, setSelectedEra] = useState<HomeEraId>('terkini_2026');
  const [eraTracks, setEraTracks] = useState<Track[]>(
    STARTER_TRACKS_BY_MOOD['Viral TikTok'].slice(0, 8)
  );
  const [isEraLoading, setIsEraLoading] = useState(false);

  const [queue, setQueue] = useState<Track[]>(STARTER_TRACKS_BY_MOOD['Viral TikTok']);
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const currentTrackRef = useRef<Track | null>(null);
  useEffect(() => {
    currentTrackRef.current = currentTrack;
  }, [currentTrack]);

  // Keep refs of Home/Personalized/Viral pools for synchronous Smart Auto-DJ enrichment
  const homeTracksRef = useRef<Track[]>(homeTracks);
  const viralTracksRef = useRef<Track[]>(viralHighlightTracks);
  const personalizedTracksRef = useRef<Track[]>(personalizedTracks);
  useEffect(() => {
    homeTracksRef.current = homeTracks;
  }, [homeTracks]);
  useEffect(() => {
    viralTracksRef.current = viralHighlightTracks;
  }, [viralHighlightTracks]);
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

  // Clean any legacy Beranda/chart localStorage caches on startup so stale tracks never appear
  useEffect(() => {
    try {
      const legacyPrefixes = [
        'soundclub_home',
        'soundclub_viral',
        'soundclub_chart',
        'soundclub_beranda',
        'soundclub_mood',
        'soundclub_era',
        'soundclub_cache',
      ];
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && legacyPrefixes.some((p) => key.startsWith(p))) {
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

  // Fetch mood chart for Speed Dial 3x3
  useEffect(() => {
    let active = true;
    setIsHomeLoading(true);
    fetchLiveViralCharts(selectedMood)
      .then((tracks) => {
        if (active && tracks.length > 0) {
          setHomeTracks(tracks);
          if (selectedMood === 'Viral TikTok') {
            setViralHighlightTracks(tracks);
          }
          if (!currentTrackRef.current) {
            setQueue(tracks);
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
  }, [selectedMood]);

  // Always keep fresh Viral TikTok highlight rail updated & gently pre-warm top 3 Speed Dial tracks
  useEffect(() => {
    let active = true;
    fetchLiveViralCharts('Viral TikTok')
      .then((tracks) => {
        if (active && tracks.length > 0) {
          setViralHighlightTracks(tracks);
          prefetchTracksInBackground(tracks.slice(0, 3));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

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
  const [trackToSave, setTrackToSave] = useState<Track | null>(null);
  const [effectsOpen, setEffectsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  // Optional Google Auth & Backup
  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const playRequestSeq = useRef(0);
  const playAbortControllerRef = useRef<AbortController | null>(null);
  const mainScrollRef = useRef<HTMLElement | null>(null);
  const playlistsRef = useRef<Playlist[]>(playlists);
  useEffect(() => {
    playlistsRef.current = playlists;
  }, [playlists]);

  useEffect(() => {
    mainScrollRef.current?.scrollTo({ top: 0 });
  }, [activeTab]);

  // Subscribe to Web Audio Engine
  useEffect(() => {
    return soundclubEngine.subscribe(setEngineState);
  }, []);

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

  const handlePlayTrack = useCallback(
    async (
      track: Track,
      nextQueue?: Track[],
      effectOverride?: SoundEffectMode,
      isCustomPlaylist = false
    ) => {
      // Zero-cancel guard: if user taps the currently loaded/loading track, never reset streamUrl or abort
      if (currentTrackRef.current?.id === track.id) {
        if (soundclubEngine.isTrackLoading(track.id)) {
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

      // Evaluate quick-skip penalty (-3 points) if switching away from a track before 15s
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
        const prevTitleKey = normalizeTitleDedupeKey(prevTrack.title);
        if (prevTitleKey) playedNormalizedTitlesRef.current.add(prevTitleKey);
      }

      // Record newly started track in session anti-loop history
      playedTrackIdsRef.current.add(track.id);
      const currentTitleKey = normalizeTitleDedupeKey(track.title);
      if (currentTitleKey) {
        playedNormalizedTitlesRef.current.add(currentTitleKey);
      }

      queueIsCustomPlaylistRef.current = Boolean(isCustomPlaylist);
      const rawPool = isCustomPlaylist
        ? nextQueue && nextQueue.length > 0
          ? nextQueue
          : [track]
        : [
            ...(nextQueue && nextQueue.length > 0 ? nextQueue : []),
            ...personalizedTracksRef.current,
            ...viralTracksRef.current,
            ...homeTracksRef.current,
          ];

      const smartQueue = buildSmartAutoDjQueue(track, rawPool, userTasteRef.current, {
        isCustomPlaylist,
        playedTrackIds: playedTrackIdsRef.current,
        playedNormalizedTitles: playedNormalizedTitlesRef.current,
        maxUpcoming: 15,
      });
      setQueue(smartQueue);
      if (smartQueue.length > 1) {
        prefetchTracksInBackground(smartQueue.slice(1, 3));
      }

      playAbortControllerRef.current?.abort();
      const controller = new AbortController();
      playAbortControllerRef.current = controller;

      const resolvedEffect = effectOverride ?? track.preferredEffect;
      const seq = ++playRequestSeq.current;
      // Reset engagement session for the new track
      playSessionRef.current = {
        trackId: track.id,
        maxSec: 0,
        duration: track.duration || 210,
        credited: false,
        penalized: false,
        ready: false,
      };

      // Dual-channel prepare: keeps previous track alive cleanly for true 600ms overlapping crossfade
      const engineSeq = soundclubEngine.prepareNewTrack(track, resolvedEffect);
      setCurrentTrack(track);

      // Background Smart Auto-DJ enrichment: ensure up to 15 unplayed 1+4 mixed tracks are queued
      if (!isCustomPlaylist && smartQueue.length < 16) {
        void fetchSmartAutoDjExpansion(track, userTasteRef.current, smartQueue, {
          playedTrackIds: playedTrackIdsRef.current,
          playedNormalizedTitles: playedNormalizedTitlesRef.current,
        })
          .then((expanded) => {
            if (seq === playRequestSeq.current && expanded.length > 1) {
              setQueue(expanded);
              prefetchTracksInBackground(expanded.slice(1, 4));
            }
          })
          .catch(() => {});
      }

      try {
        const resolved = await resolveTrackPlayable(track, controller.signal);
        if (controller.signal.aborted || seq !== playRequestSeq.current) return;
        setCurrentTrack(resolved);
        await soundclubEngine.playTrack(resolved, resolvedEffect, engineSeq);
      } catch (err) {
        if (
          controller.signal.aborted ||
          seq !== playRequestSeq.current ||
          (err instanceof DOMException && err.name === 'AbortError')
        ) {
          return;
        }
        await soundclubEngine.playTrack(track, resolvedEffect, engineSeq);
      }
    },
    []
  );

  // Smart Background Pre-Fetch: as soon as current track plays, quietly cache Next Track + top 3 visible tracks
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
    if (soundclubEngine.isTrackLoading()) {
      return;
    }
    const activeTrack = currentTrackRef.current;
    if (soundclubEngine.hasActiveSourceForTrack(activeTrack?.id)) {
      soundclubEngine.togglePlayPause();
      return;
    }
    if (activeTrack) {
      void handlePlayTrack(activeTrack, queue, undefined, queueIsCustomPlaylistRef.current);
    }
  }, [handlePlayTrack, queue]);

  const handleNextTrack = useCallback(
    (_fromAutoEnded = false) => {
      if (queue.length === 0) return;
      if (!currentTrack) {
        void handlePlayTrack(
          queue[0],
          queue,
          queue[0].preferredEffect,
          queueIsCustomPlaylistRef.current
        );
        return;
      }

      if (queueIsCustomPlaylistRef.current) {
        const idx = queue.findIndex((t) => t.id === currentTrack.id);
        const nextIdx = idx >= 0 ? (idx + 1) % queue.length : 0;
        const nextTrack = queue[nextIdx];
        void handlePlayTrack(nextTrack, queue, nextTrack.preferredEffect, true);
        return;
      }

      // Non-playlist playback (Search / Beranda): strictly exclude 100% of playedTrackIds & playedNormalizedTitles
      const idx = queue.findIndex((t) => t.id === currentTrack.id);
      const rotated = idx >= 0 ? [...queue.slice(idx + 1), ...queue.slice(0, idx)] : queue;
      const unplayedInQueue = filterUnplayedTracks(
        currentTrack,
        rotated,
        playedTrackIdsRef.current,
        playedNormalizedTitlesRef.current
      );
      const fallbackPool = [
        ...personalizedTracksRef.current,
        ...viralTracksRef.current,
        ...homeTracksRef.current,
      ];
      const unplayedInFallback = filterUnplayedTracks(
        currentTrack,
        fallbackPool,
        playedTrackIdsRef.current,
        playedNormalizedTitlesRef.current
      );

      let nextTrack = unplayedInQueue[0] || unplayedInFallback[0];
      if (!nextTrack) {
        // Entire session catalog played: reset older history (keep only current track) so Next stays fresh & never loops 2 tracks
        playedTrackIdsRef.current = new Set([currentTrack.id]);
        const curKey = normalizeTitleDedupeKey(currentTrack.title);
        playedNormalizedTitlesRef.current = curKey ? new Set([curKey]) : new Set();
        const freshCandidates = filterUnplayedTracks(
          currentTrack,
          [...rotated, ...fallbackPool],
          playedTrackIdsRef.current,
          playedNormalizedTitlesRef.current
        );
        nextTrack = freshCandidates[0];
      }

      if (!nextTrack) return;
      void handlePlayTrack(nextTrack, queue, nextTrack.preferredEffect, false);
    },
    [currentTrack, handlePlayTrack, queue]
  );

  const handlePrevTrack = useCallback(() => {
    if (queue.length === 0) return;
    if (engineState.currentTime > 4) {
      soundclubEngine.seekTo(0);
      return;
    }
    const lastFromHistory = historyStackRef.current.pop();
    if (lastFromHistory) {
      void handlePlayTrack(
        lastFromHistory,
        queue,
        lastFromHistory.preferredEffect,
        queueIsCustomPlaylistRef.current
      );
      return;
    }
    if (!currentTrack) {
      void handlePlayTrack(
        queue[0],
        queue,
        queue[0].preferredEffect,
        queueIsCustomPlaylistRef.current
      );
      return;
    }
    const idx = queue.findIndex((t) => t.id === currentTrack.id);
    const prevIdx = idx >= 0 ? (idx - 1 + queue.length) % queue.length : 0;
    const prevTrack = queue[prevIdx];
    void handlePlayTrack(
      prevTrack,
      queue,
      prevTrack.preferredEffect,
      queueIsCustomPlaylistRef.current
    );
  }, [currentTrack, engineState.currentTime, handlePlayTrack, queue]);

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
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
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
          onToggleEightD={() => soundclubEngine.toggleEightD()}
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
                    viralHighlightTracks={viralHighlightTracks}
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
              isPlaying={engineState.isPlaying}
              isLoading={engineState.isLoading}
              currentTime={engineState.currentTime}
              duration={engineState.duration}
              effect={engineState.effect}
              deviceStatus={engineState.deviceStatus}
              isLiked={likedTrackIds.has(currentTrack.id)}
              onToggleLike={handleToggleLike}
              onToggleEightD={() => soundclubEngine.toggleEightD()}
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
          {effectsOpen && (
            <EffectsModal
              open={effectsOpen}
              onClose={() => setEffectsOpen(false)}
              effect={engineState.effect}
              onSelectEffect={(eff) => soundclubEngine.setEffect(eff)}
              deviceStatus={engineState.deviceStatus}
              onToggleEightD={() => soundclubEngine.toggleEightD()}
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
      </div>
    </ErrorBoundary>
  );
}
