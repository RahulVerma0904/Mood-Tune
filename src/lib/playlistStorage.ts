import type {
  MoodId,
  Playlist,
  SavedTrack,
  TrackItem,
  YouTubeVideoItem,
} from "./types";

const VALID_MOOD_IDS = new Set<string>([
  "happy",
  "sad",
  "romantic",
  "gym",
]);

export const PLAYLISTS_STORAGE_KEY = "moodtunes_playlists_v1";

export function toSavedTrack(track: TrackItem): SavedTrack {
  return {
    id: track.id,
    uri: track.uri,
    source: "spotify",
    name: track.name,
    artistNames: track.artistNames,
    albumName: track.albumName,
    imageUrl: track.imageUrl,
    spotifyUrl: track.spotifyUrl,
    durationMs: track.durationMs,
  };
}

export function youtubeToSavedTrack(video: YouTubeVideoItem): SavedTrack {
  return {
    id: video.id,
    uri: video.uri,
    source: "youtube",
    name: video.name,
    artistNames: video.channelTitle,
    albumName: "YouTube Music",
    imageUrl: video.imageUrl,
    spotifyUrl: video.youtubeUrl,
    durationMs: 0,
  };
}

export function loadPlaylistsFromStorage(): Playlist[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(PLAYLISTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is Playlist =>
        Boolean(item) &&
        typeof item.id === "string" &&
        typeof item.name === "string" &&
        typeof item.mood === "string" &&
        VALID_MOOD_IDS.has(item.mood) &&
        Array.isArray(item.tracks)
    );
  } catch {
    return [];
  }
}

export function savePlaylistsToStorage(playlists: Playlist[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      PLAYLISTS_STORAGE_KEY,
      JSON.stringify(playlists)
    );
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function createPlaylistRecord(name: string, mood: MoodId): Playlist {
  const now = Date.now();
  const id =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `pl_${now}_${Math.random().toString(36).slice(2, 8)}`;

  return {
    id,
    name: name.trim() || "Untitled Playlist",
    mood,
    tracks: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function reorderList<T>(list: T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= list.length ||
    toIndex >= list.length ||
    fromIndex === toIndex
  ) {
    return list;
  }
  const next = [...list];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function formatDuration(ms: number): string {
  if (!ms || ms <= 0) return "";
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}
