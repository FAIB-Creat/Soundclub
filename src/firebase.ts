import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  collection,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  serverTimestamp,
  Timestamp,
  type Firestore,
} from 'firebase/firestore';
import type { Playlist, PlaylistTrackItem } from './types/music';

function readEnv(key: string): string {
  try {
    const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
    return typeof env?.[key] === 'string' ? env[key]!.trim() : '';
  } catch {
    return '';
  }
}

const firebaseConfig = {
  apiKey: readEnv('VITE_FIREBASE_API_KEY'),
  authDomain: readEnv('VITE_FIREBASE_AUTH_DOMAIN'),
  projectId: readEnv('VITE_FIREBASE_PROJECT_ID'),
  storageBucket: readEnv('VITE_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: readEnv('VITE_FIREBASE_MESSAGING_SENDER_ID'),
  appId: readEnv('VITE_FIREBASE_APP_ID'),
  measurementId: readEnv('VITE_FIREBASE_MEASUREMENT_ID'),
};

const firestoreDatabaseId = readEnv('VITE_FIREBASE_DATABASE_ID');

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

let app: FirebaseApp | null = null;
let firestoreInstance: Firestore | null = null;
let authInstance: Auth | null = null;

if (isFirebaseConfigured) {
  try {
    app = initializeApp(firebaseConfig);
    firestoreInstance = firestoreDatabaseId
      ? getFirestore(app, firestoreDatabaseId)
      : getFirestore(app);
    authInstance = getAuth(app);
  } catch {
    app = null;
    firestoreInstance = null;
    authInstance = null;
  }
}

export const db = firestoreInstance;
export const auth = authInstance;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo:
        auth?.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;
export async function testFirestoreConnection(): Promise<void> {
  if (connectionTested || !db) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export async function signInWithGoogle(): Promise<User> {
  if (!auth) {
    throw new Error('Sinkronisasi cloud belum dikonfigurasi. Musik & playlist tetap tersimpan aman di perangkat.');
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

export async function signOutGoogle(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}

export function subscribeAuth(callback: (user: User | null) => void): () => void {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

function sanitizePlaylistId(id: string): string {
  const cleaned = id.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 128);
  return cleaned || 'playlist_default';
}

function serializeTrackForCloud(item: PlaylistTrackItem): Record<string, string | number> {
  const out: Record<string, string | number> = {
    id: String(item.track.id).slice(0, 200),
    title: String(item.track.title).slice(0, 200),
    artist: String(item.track.artist).slice(0, 160),
    artworkUrl: String(item.track.artworkUrl || '').slice(0, 500),
    streamUrl: String(item.track.streamUrl || '').slice(0, 800),
    source: String(item.track.source || 'itunes').slice(0, 40),
    duration: Number.isFinite(item.track.duration) ? item.track.duration : 210,
    savedEffect: item.savedEffect,
    addedAt: item.addedAt,
  };
  if (item.track.searchQuery) {
    out.searchQuery = String(item.track.searchQuery).slice(0, 240);
  }
  if (item.track.pipedVideoId) {
    out.pipedVideoId = String(item.track.pipedVideoId).slice(0, 64);
  }
  return out;
}

export async function backupPlaylistsToCloud(
  uid: string,
  playlists: Playlist[]
): Promise<void> {
  if (!db) return;
  const basePath = `users/${uid}/playlists`;
  for (const pl of playlists.slice(0, 30)) {
    const safeId = sanitizePlaylistId(pl.id);
    const docPath = `${basePath}/${safeId}`;
    const docRef = doc(db, basePath, safeId);
    const cleanName = pl.name.trim().slice(0, 80) || 'Playlist Baru';
    const cloudTracks = pl.tracks
      .filter((item) => item.track.source !== 'local')
      .slice(0, 50)
      .map(serializeTrackForCloud);

    try {
      await updateDoc(docRef, {
        name: cleanName,
        tracks: cloudTracks,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      const code = (error as { code?: string } | null)?.code;
      if (code === 'not-found') {
        try {
          await setDoc(docRef, {
            id: safeId,
            ownerId: uid,
            name: cleanName,
            tracks: cloudTracks,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (createErr) {
          handleFirestoreError(createErr, OperationType.CREATE, docPath);
        }
      } else {
        handleFirestoreError(error, OperationType.UPDATE, docPath);
      }
    }
  }
}

export async function fetchCloudPlaylists(uid: string): Promise<Playlist[]> {
  if (!db) return [];
  const basePath = `users/${uid}/playlists`;
  try {
    const q = query(
      collection(db, basePath),
      where('ownerId', '==', uid),
      limit(30)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => {
      const data = d.data();
      const createdAtMs =
        data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now();
      const tracksRaw = Array.isArray(data.tracks) ? data.tracks : [];
      const tracks: PlaylistTrackItem[] = tracksRaw.map((t: Record<string, unknown>) => ({
        track: {
          id: String(t.id || ''),
          title: String(t.title || 'Tanpa Judul'),
          artist: String(t.artist || 'Artis'),
          artworkUrl: String(t.artworkUrl || ''),
          streamUrl: String(t.streamUrl || ''),
          searchQuery: typeof t.searchQuery === 'string' ? t.searchQuery : undefined,
          pipedVideoId: typeof t.pipedVideoId === 'string' ? t.pipedVideoId : undefined,
          source: (String(t.source || 'itunes') as PlaylistTrackItem['track']['source']),
          duration: Number(t.duration || 210),
        },
        savedEffect: (String(t.savedEffect || 'original') as PlaylistTrackItem['savedEffect']),
        addedAt: Number(t.addedAt || Date.now()),
      }));
      return {
        id: d.id,
        name: String(data.name || 'Playlist'),
        tracks,
        createdAt: createdAtMs,
        synced: true,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, basePath);
  }
}

export async function deleteCloudPlaylist(uid: string, playlistId: string): Promise<void> {
  if (!db) return;
  const safeId = sanitizePlaylistId(playlistId);
  const docPath = `users/${uid}/playlists/${safeId}`;
  try {
    await deleteDoc(doc(db, `users/${uid}/playlists`, safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}
