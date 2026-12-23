"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MOODS, MOOD_MAP, isMoodId } from "@/lib/moods";
import { formatDuration, toSavedTrack } from "@/lib/playlistStorage";
import { useMoodTunes } from "@/context/MoodTunesContext";
import {
  AlbumItem,
  ArtistItem,
  SearchApiResponse,
  SearchSectionResult,
  TrackItem,
} from "@/lib/types";

type TabType = "all" | "track" | "artist" | "album";

function CoverImage({
  src,
  alt,
  rounded = "rounded-xl",
}: {
  src: string | null;
  alt: string;
  rounded?: string;
}) {
  if (!src) {
    return (
      <div
        className={`flex aspect-square w-full items-center justify-center bg-zinc-800 text-3xl text-zinc-500 ${rounded}`}
        aria-hidden="true"
      >
        ♪
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={`aspect-square w-full object-cover ${rounded}`}
    />
  );
}

export function SearchClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlQuery = searchParams.get("q") ?? "";
  const urlMood = searchParams.get("mood");
  const rawType = searchParams.get("type");
  const urlType: TabType =
    rawType === "track" || rawType === "artist" || rawType === "album"
      ? rawType
      : "all";

  const { setActiveMood, playMedia, openAddToPlaylistModal, currentMedia } =
    useMoodTunes();

  const [inputQuery, setInputQuery] = useState(urlQuery);
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);
  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    setInputQuery(urlQuery);
  }
  const [tracks, setTracks] = useState<SearchSectionResult<TrackItem> | null>(
    null
  );
  const [artists, setArtists] =
    useState<SearchSectionResult<ArtistItem> | null>(null);
  const [albums, setAlbums] = useState<SearchSectionResult<AlbumItem> | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState<TabType | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isMoodId(urlMood)) {
      setActiveMood(urlMood);
    }
  }, [urlMood, setActiveMood]);

  const fetchResults = useCallback(
    async (q: string, type: TabType, offset = 0, append = false) => {
      if (!q.trim()) {
        setTracks(null);
        setArtists(null);
        setAlbums(null);
        setError(null);
        return;
      }

      if (append) {
        setLoadingMore(type);
      } else {
        setLoading(true);
        setError(null);
      }

      try {
        const res = await fetch(
          `/api/spotify/search?q=${encodeURIComponent(q)}&type=${type}&offset=${offset}`
        );
        const data = (await res.json()) as SearchApiResponse & {
          error?: string;
        };

        if (!res.ok) {
          throw new Error(data.error || "Failed to search Spotify.");
        }

        if (append) {
          if (data.tracks) {
            setTracks((prev) =>
              prev
                ? {
                    ...data.tracks!,
                    items: [...prev.items, ...data.tracks!.items],
                  }
                : data.tracks!
            );
          }
          if (data.artists) {
            setArtists((prev) =>
              prev
                ? {
                    ...data.artists!,
                    items: [...prev.items, ...data.artists!.items],
                  }
                : data.artists!
            );
          }
          if (data.albums) {
            setAlbums((prev) =>
              prev
                ? {
                    ...data.albums!,
                    items: [...prev.items, ...data.albums!.items],
                  }
                : data.albums!
            );
          }
        } else {
          setTracks(data.tracks ?? null);
          setArtists(data.artists ?? null);
          setAlbums(data.albums ?? null);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to search Spotify."
        );
      } finally {
        setLoading(false);
        setLoadingMore(null);
      }
    },
    []
  );

  useEffect(() => {
    const id = window.setTimeout(() => {
      if (urlQuery.trim()) {
        void fetchResults(urlQuery, urlType, 0, false);
      } else {
        setTracks(null);
        setArtists(null);
        setAlbums(null);
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, [urlQuery, urlType, fetchResults]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputQuery.trim();
    if (!trimmed) return;
    const params = new URLSearchParams();
    params.set("q", trimmed);
    params.set("type", urlType);
    if (isMoodId(urlMood)) {
      params.set("mood", urlMood);
    }
    router.push(`/search?${params.toString()}`);
  };

  const handleTabChange = (nextType: TabType) => {
    const params = new URLSearchParams();
    if (urlQuery) params.set("q", urlQuery);
    params.set("type", nextType);
    if (isMoodId(urlMood)) params.set("mood", urlMood);
    router.push(`/search?${params.toString()}`);
  };

  const handleMoodChip = (moodId: string) => {
    if (!isMoodId(moodId)) return;
    const mood = MOOD_MAP[moodId];
    setActiveMood(mood.id);
    router.push(
      `/search?q=${encodeURIComponent(mood.searchQuery)}&mood=${mood.id}&type=track`
    );
  };

  const handleLoadMore = (sectionType: "track" | "artist" | "album") => {
    const currentOffset =
      sectionType === "track"
        ? tracks?.items.length ?? 0
        : sectionType === "artist"
        ? artists?.items.length ?? 0
        : albums?.items.length ?? 0;

    fetchResults(urlQuery, sectionType, currentOffset, true);
  };

  const activeMoodConfig = isMoodId(urlMood) ? MOOD_MAP[urlMood] : null;
  const hasAnyResults =
    (tracks?.items.length ?? 0) > 0 ||
    (artists?.items.length ?? 0) > 0 ||
    (albums?.items.length ?? 0) > 0;

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 sm:p-6">
        <form
          onSubmit={handleSubmit}
          role="search"
          className="flex flex-col gap-3 sm:flex-row"
        >
          <label htmlFor="search-page-input" className="sr-only">
            Search songs, artists, or albums
          </label>
          <input
            id="search-page-input"
            type="search"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder="Search songs, artists, or albums..."
            className="flex-1 rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm text-white placeholder-zinc-400 focus:border-zinc-400 focus:outline-none sm:text-base"
          />
          <button
            type="submit"
            className="rounded-xl px-5 py-2.5 text-sm font-semibold transition hover:opacity-90 sm:text-base"
            style={{
              backgroundColor: "var(--mood-accent)",
              color: "var(--mood-accent-text)",
            }}
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Result type">
            {(
              [
                { id: "all", label: "All" },
                { id: "track", label: "Songs" },
                { id: "artist", label: "Artists" },
                { id: "album", label: "Albums" },
              ] as const
            ).map((tab) => {
              const selected = urlType === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleTabChange(tab.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                    selected
                      ? "text-zinc-950"
                      : "border border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-600"
                  }`}
                  style={
                    selected
                      ? {
                          backgroundColor: "var(--mood-accent)",
                          color: "var(--mood-accent-text)",
                        }
                      : undefined
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeMoodConfig && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-950 px-3 py-1 text-xs font-medium text-zinc-200">
              <span>{activeMoodConfig.emoji}</span>
              <span>Mood: {activeMoodConfig.label}</span>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="mr-1 text-xs text-zinc-400">Quick moods:</span>
          {MOODS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => handleMoodChip(m.id)}
              className="rounded-full border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-300 transition hover:border-zinc-600 hover:text-white"
            >
              {m.emoji} {m.label}
            </button>
          ))}
        </div>
      </section>

      {!urlQuery.trim() && !loading && (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 p-10 text-center">
          <h1 className="text-xl font-semibold text-white">
            Search Spotify&apos;s catalog
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Enter a song, artist, or album above, or pick a mood chip to start
            discovering tracks.
          </p>
        </div>
      )}

      {loading && (
        <div
          aria-busy="true"
          aria-label="Loading search results"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="flex animate-pulse flex-col gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4"
            >
              <div className="aspect-square w-full rounded-xl bg-zinc-800" />
              <div className="h-4 w-3/4 rounded bg-zinc-800" />
              <div className="h-3 w-1/2 rounded bg-zinc-800" />
            </div>
          ))}
        </div>
      )}

      {error && !loading && (
        <div
          role="alert"
          className="rounded-2xl border border-red-500/40 bg-red-950/30 p-6 text-sm text-red-200"
        >
          <p className="font-semibold text-red-100">Could not load Spotify results</p>
          <p className="mt-1 text-red-200/90">{error}</p>
        </div>
      )}

      {!loading && !error && urlQuery.trim() && !hasAnyResults && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-10 text-center">
          <p className="text-lg font-semibold text-white">
            No results found for &ldquo;{urlQuery}&rdquo;
          </p>
          <p className="mt-1 text-sm text-zinc-400">
            Try a different keyword, artist name, or mood.
          </p>
        </div>
      )}

      {!loading && !error && tracks && tracks.items.length > 0 && (
        <section aria-labelledby="songs-heading" className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 id="songs-heading" className="text-xl font-bold text-white">
              Songs
            </h2>
            <span className="text-xs text-zinc-400">
              Showing {tracks.items.length} of {tracks.total}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tracks.items.map((track) => {
              const isPlaying = currentMedia?.uri === track.uri;
              return (
                <article
                  key={track.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 transition hover:border-zinc-700"
                >
                  <div className="flex flex-col gap-3">
                    <CoverImage
                      src={track.imageUrl}
                      alt={`${track.name} album cover`}
                    />
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-semibold text-white">
                        {track.name}
                      </h3>
                      <p className="truncate text-sm text-zinc-400">
                        {track.artistNames}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-zinc-500">
                        {track.albumName}
                        {track.durationMs > 0
                          ? ` · ${formatDuration(track.durationMs)}`
                          : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        playMedia({
                          uri: track.uri,
                          title: track.name,
                          subtitle: track.artistNames,
                          imageUrl: track.imageUrl,
                          spotifyUrl: track.spotifyUrl,
                          type: "track",
                        })
                      }
                      className="rounded-full px-3.5 py-1.5 text-xs font-semibold transition hover:opacity-90"
                      style={{
                        backgroundColor: "var(--mood-accent)",
                        color: "var(--mood-accent-text)",
                      }}
                    >
                      {isPlaying ? "Playing" : "Play"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        openAddToPlaylistModal(toSavedTrack(track))
                      }
                      className="rounded-full border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-800"
                    >
                      Add to playlist
                    </button>
                    <a
                      href={track.spotifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-auto text-xs font-medium text-zinc-400 underline underline-offset-4 hover:text-[#1DB954]"
                    >
                      Open in Spotify
                    </a>
                  </div>
                </article>
              );
            })}
          </div>

          {tracks.hasMore && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                disabled={loadingMore === "track"}
                onClick={() => handleLoadMore("track")}
                className="rounded-full border border-zinc-700 bg-zinc-900 px-6 py-2 text-sm font-medium text-white transition hover:border-zinc-500 disabled:opacity-50"
              >
                {loadingMore === "track" ? "Loading..." : "Load more songs (10)"}
              </button>
            </div>
          )}
        </section>
      )}

      {!loading && !error && artists && artists.items.length > 0 && (
        <section aria-labelledby="artists-heading" className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 id="artists-heading" className="text-xl font-bold text-white">
              Artists
            </h2>
            <span className="text-xs text-zinc-400">
              Showing {artists.items.length} of {artists.total}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {artists.items.map((artist) => (
              <article
                key={artist.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 transition hover:border-zinc-700"
              >
                <div className="flex flex-col gap-3">
                  <CoverImage
                    src={artist.imageUrl}
                    alt={`${artist.name} photo`}
                    rounded="rounded-full"
                  />
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-semibold text-white">
                      {artist.name}
                    </h3>
                    <p className="truncate text-xs text-zinc-400">
                      {artist.genres.length > 0
                        ? artist.genres.join(" · ")
                        : "Artist on Spotify"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      playMedia({
                        uri: artist.uri,
                        title: artist.name,
                        subtitle: "Artist",
                        imageUrl: artist.imageUrl,
                        spotifyUrl: artist.spotifyUrl,
                        type: "artist",
                      })
                    }
                    className="rounded-full px-3.5 py-1.5 text-xs font-semibold transition hover:opacity-90"
                    style={{
                      backgroundColor: "var(--mood-accent)",
                      color: "var(--mood-accent-text)",
                    }}
                  >
                    Play
                  </button>
                  <a
                    href={artist.spotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-auto text-xs font-medium text-zinc-400 underline underline-offset-4 hover:text-[#1DB954]"
                  >
                    Open in Spotify
                  </a>
                </div>
              </article>
            ))}
          </div>

          {artists.hasMore && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                disabled={loadingMore === "artist"}
                onClick={() => handleLoadMore("artist")}
                className="rounded-full border border-zinc-700 bg-zinc-900 px-6 py-2 text-sm font-medium text-white transition hover:border-zinc-500 disabled:opacity-50"
              >
                {loadingMore === "artist"
                  ? "Loading..."
                  : "Load more artists (10)"}
              </button>
            </div>
          )}
        </section>
      )}

      {!loading && !error && albums && albums.items.length > 0 && (
        <section aria-labelledby="albums-heading" className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 id="albums-heading" className="text-xl font-bold text-white">
              Albums
            </h2>
            <span className="text-xs text-zinc-400">
              Showing {albums.items.length} of {albums.total}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {albums.items.map((album) => (
              <article
                key={album.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 transition hover:border-zinc-700"
              >
                <div className="flex flex-col gap-3">
                  <CoverImage
                    src={album.imageUrl}
                    alt={`${album.name} album cover`}
                  />
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-semibold text-white">
                      {album.name}
                    </h3>
                    <p className="truncate text-sm text-zinc-400">
                      {album.artists}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      {album.releaseYear || "Album"}
                      {album.totalTracks > 0
                        ? ` · ${album.totalTracks} tracks`
                        : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      playMedia({
                        uri: album.uri,
                        title: album.name,
                        subtitle: album.artists,
                        imageUrl: album.imageUrl,
                        spotifyUrl: album.spotifyUrl,
                        type: "album",
                      })
                    }
                    className="rounded-full px-3.5 py-1.5 text-xs font-semibold transition hover:opacity-90"
                    style={{
                      backgroundColor: "var(--mood-accent)",
                      color: "var(--mood-accent-text)",
                    }}
                  >
                    Play
                  </button>
                  <a
                    href={album.spotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-auto text-xs font-medium text-zinc-400 underline underline-offset-4 hover:text-[#1DB954]"
                  >
                    Open in Spotify
                  </a>
                </div>
              </article>
            ))}
          </div>

          {albums.hasMore && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                disabled={loadingMore === "album"}
                onClick={() => handleLoadMore("album")}
                className="rounded-full border border-zinc-700 bg-zinc-900 px-6 py-2 text-sm font-medium text-white transition hover:border-zinc-500 disabled:opacity-50"
              >
                {loadingMore === "album"
                  ? "Loading..."
                  : "Load more albums (10)"}
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
