import {
  AlbumItem,
  ArtistItem,
  SearchApiResponse,
  SearchSectionResult,
  TrackItem,
} from "./types";

const SPOTIFY_TOKEN_URL = "https://accounts.spotify.com/api/token";
const SPOTIFY_SEARCH_URL = "https://api.spotify.com/v1/search";

// Spotify Development Mode caps GET /v1/search at 10 items per type.
export const SPOTIFY_DEV_MODE_LIMIT = 10;

export type SearchType = "track" | "artist" | "album" | "all";

interface CachedToken {
  accessToken: string;
  expiresAt: number;
}

let cachedToken: CachedToken | null = null;

export class SpotifyApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code:
      | "MISSING_CREDENTIALS"
      | "INVALID_CREDENTIALS"
      | "PREMIUM_REQUIRED"
      | "RATE_LIMITED"
      | "UPSTREAM_ERROR"
  ) {
    super(message);
    this.name = "SpotifyApiError";
  }
}

async function getSpotifyAccessToken(): Promise<string> {
  const clientId = process.env.SPOTIFY_CLIENT_ID?.trim();
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET?.trim();

  if (
    !clientId ||
    !clientSecret ||
    clientId === "your_spotify_client_id_here" ||
    clientSecret === "your_spotify_client_secret_here"
  ) {
    throw new SpotifyApiError(
      "Spotify API credentials are not configured. Add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET to .env.local.",
      503,
      "MISSING_CREDENTIALS"
    );
  }

  const now = Date.now();
  if (cachedToken && cachedToken.expiresAt > now + 60_000) {
    return cachedToken.accessToken;
  }

  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString(
    "base64"
  );

  const response = await fetch(SPOTIFY_TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basicAuth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "client_credentials" }),
    cache: "no-store",
  });

  if (response.status === 403) {
    const detail = (await response.text().catch(() => "")).trim();
    throw new SpotifyApiError(
      detail ||
        "Spotify rejected this request (HTTP 403). Development Mode apps require an active Spotify Premium subscription on the app owner's account.",
      403,
      "PREMIUM_REQUIRED"
    );
  }

  if (!response.ok) {
    cachedToken = null;
    if (response.status === 400 || response.status === 401) {
      throw new SpotifyApiError(
        "Spotify rejected the configured Client ID or Client Secret.",
        502,
        "INVALID_CREDENTIALS"
      );
    }
    throw new SpotifyApiError(
      `Failed to authenticate with Spotify (HTTP ${response.status}).`,
      502,
      "UPSTREAM_ERROR"
    );
  }

  const data = (await response.json()) as {
    access_token: string;
    expires_in: number;
  };

  cachedToken = {
    accessToken: data.access_token,
    expiresAt: now + data.expires_in * 1000,
  };

  return cachedToken.accessToken;
}

interface RawImage {
  url: string;
}

interface RawArtist {
  id: string;
  uri: string;
  name: string;
  images?: RawImage[];
  genres?: string[];
  external_urls?: { spotify?: string };
}

interface RawAlbum {
  id: string;
  uri: string;
  name: string;
  artists?: { name: string }[];
  release_date?: string;
  total_tracks?: number;
  images?: RawImage[];
  external_urls?: { spotify?: string };
}

interface RawTrack {
  id: string;
  uri: string;
  name: string;
  duration_ms?: number;
  artists?: { id: string; name: string; external_urls?: { spotify?: string } }[];
  album?: {
    name?: string;
    images?: RawImage[];
    external_urls?: { spotify?: string };
  };
  external_urls?: { spotify?: string };
}

interface RawPaging<T> {
  items?: (T | null)[];
  total?: number;
  offset?: number;
  limit?: number;
  next?: string | null;
}

function pickImage(images?: RawImage[]): string | null {
  if (!images || images.length === 0) return null;
  // Prefer medium resolution (~300px) when available, else first.
  return images[1]?.url ?? images[0]?.url ?? null;
}

function mapTrack(raw: RawTrack): TrackItem {
  const artists = (raw.artists ?? []).map((artist) => ({
    id: artist.id,
    name: artist.name,
    spotifyUrl:
      artist.external_urls?.spotify ??
      `https://open.spotify.com/artist/${artist.id}`,
  }));

  return {
    id: raw.id,
    uri: raw.uri,
    name: raw.name,
    artists,
    artistNames: artists.map((a) => a.name).join(", ") || "Unknown Artist",
    albumName: raw.album?.name ?? "Unknown Album",
    albumUrl: raw.album?.external_urls?.spotify ?? "https://open.spotify.com",
    imageUrl: pickImage(raw.album?.images),
    durationMs: raw.duration_ms ?? 0,
    spotifyUrl:
      raw.external_urls?.spotify ?? `https://open.spotify.com/track/${raw.id}`,
  };
}

function mapArtist(raw: RawArtist): ArtistItem {
  return {
    id: raw.id,
    uri: raw.uri,
    name: raw.name,
    imageUrl: pickImage(raw.images),
    genres: (raw.genres ?? []).slice(0, 3),
    spotifyUrl:
      raw.external_urls?.spotify ??
      `https://open.spotify.com/artist/${raw.id}`,
  };
}

function mapAlbum(raw: RawAlbum): AlbumItem {
  return {
    id: raw.id,
    uri: raw.uri,
    name: raw.name,
    artists:
      (raw.artists ?? []).map((a) => a.name).join(", ") || "Unknown Artist",
    releaseYear: raw.release_date ? raw.release_date.slice(0, 4) : "",
    totalTracks: raw.total_tracks ?? 0,
    imageUrl: pickImage(raw.images),
    spotifyUrl:
      raw.external_urls?.spotify ?? `https://open.spotify.com/album/${raw.id}`,
  };
}

function buildSection<Raw, Mapped>(
  paging: RawPaging<Raw> | undefined,
  mapper: (item: Raw) => Mapped
): SearchSectionResult<Mapped> | undefined {
  if (!paging) return undefined;
  const items = (paging.items ?? []).filter((x): x is Raw => Boolean(x)).map(mapper);
  const offset = paging.offset ?? 0;
  const limit = paging.limit ?? SPOTIFY_DEV_MODE_LIMIT;
  const total = paging.total ?? items.length;
  const hasMore = Boolean(paging.next) && offset + items.length < total;

  return {
    items,
    total,
    offset,
    limit,
    hasMore,
  };
}

export async function searchSpotify(params: {
  query: string;
  type: SearchType;
  offset?: number;
}): Promise<SearchApiResponse> {
  const token = await getSpotifyAccessToken();
  const offset = Math.max(0, Math.floor(params.offset ?? 0));
  const typeParam =
    params.type === "all" ? "track,artist,album" : params.type;

  const url = new URL(SPOTIFY_SEARCH_URL);
  url.searchParams.set("q", params.query);
  url.searchParams.set("type", typeParam);
  url.searchParams.set("limit", String(SPOTIFY_DEV_MODE_LIMIT));
  url.searchParams.set("offset", String(offset));

  const response = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  if (response.status === 401) {
    // Token may have been invalidated early; clear cache and retry once.
    cachedToken = null;
    const freshToken = await getSpotifyAccessToken();
    const retry = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${freshToken}` },
      cache: "no-store",
    });
    if (!retry.ok) {
      throw new SpotifyApiError(
        `Spotify search failed (HTTP ${retry.status}).`,
        502,
        "UPSTREAM_ERROR"
      );
    }
    const retryJson = (await retry.json()) as {
      tracks?: RawPaging<RawTrack>;
      artists?: RawPaging<RawArtist>;
      albums?: RawPaging<RawAlbum>;
    };
    return {
      query: params.query,
      tracks: buildSection(retryJson.tracks, mapTrack),
      artists: buildSection(retryJson.artists, mapArtist),
      albums: buildSection(retryJson.albums, mapAlbum),
    };
  }

  if (response.status === 429) {
    throw new SpotifyApiError(
      "Spotify rate limit reached. Please wait a moment and try again.",
      429,
      "RATE_LIMITED"
    );
  }

  if (response.status === 403) {
    const detail = (await response.text().catch(() => "")).trim();
    throw new SpotifyApiError(
      detail ||
        "Spotify rejected this request (HTTP 403). Development Mode apps require an active Spotify Premium subscription on the app owner's account.",
      403,
      "PREMIUM_REQUIRED"
    );
  }

  if (!response.ok) {
    throw new SpotifyApiError(
      `Spotify search failed (HTTP ${response.status}).`,
      502,
      "UPSTREAM_ERROR"
    );
  }

  const json = (await response.json()) as {
    tracks?: RawPaging<RawTrack>;
    artists?: RawPaging<RawArtist>;
    albums?: RawPaging<RawAlbum>;
  };

  return {
    query: params.query,
    tracks: buildSection(json.tracks, mapTrack),
    artists: buildSection(json.artists, mapArtist),
    albums: buildSection(json.albums, mapAlbum),
  };
}
