export type MediaSource = "spotify" | "youtube";

export type MoodId = "happy" | "sad" | "romantic" | "gym";

export interface MoodConfig {
  id: MoodId;
  label: string;
  description: string;
  searchQuery: string;
  accent: string;
  accentText: string;
  emoji: string;
}

export interface TrackItem {
  id: string;
  uri: string;
  name: string;
  artists: { id: string; name: string; spotifyUrl: string }[];
  artistNames: string;
  albumName: string;
  albumUrl: string;
  imageUrl: string | null;
  durationMs: number;
  spotifyUrl: string;
}

export interface ArtistItem {
  id: string;
  uri: string;
  name: string;
  imageUrl: string | null;
  genres: string[];
  spotifyUrl: string;
}

export interface AlbumItem {
  id: string;
  uri: string;
  name: string;
  artists: string;
  releaseYear: string;
  totalTracks: number;
  imageUrl: string | null;
  spotifyUrl: string;
}

export interface SearchSectionResult<T> {
  items: T[];
  total: number;
  offset: number;
  limit: number;
  hasMore: boolean;
}

export interface SearchApiResponse {
  query: string;
  tracks?: SearchSectionResult<TrackItem>;
  artists?: SearchSectionResult<ArtistItem>;
  albums?: SearchSectionResult<AlbumItem>;
}

export interface YouTubeVideoItem {
  id: string;
  uri: string;
  name: string;
  channelTitle: string;
  publishedAt: string;
  imageUrl: string | null;
  youtubeUrl: string;
}

export interface YouTubeSearchResponse {
  query: string;
  items: YouTubeVideoItem[];
  nextPageToken: string | null;
  totalResults: number;
}

/**
 * Minimal track metadata stored in localStorage for user playlists.
 * Stores only the track/video ID and basic display details.
 */
export interface SavedTrack {
  id: string;
  uri: string;
  source?: MediaSource;
  name: string;
  artistNames: string;
  albumName: string;
  imageUrl: string | null;
  spotifyUrl: string;
  durationMs: number;
}

export interface Playlist {
  id: string;
  name: string;
  mood: MoodId;
  tracks: SavedTrack[];
  createdAt: number;
  updatedAt: number;
}

export interface PlayableMedia {
  uri: string;
  source?: MediaSource;
  title: string;
  subtitle: string;
  imageUrl: string | null;
  spotifyUrl: string;
  type: "track" | "artist" | "album" | "video";
}
