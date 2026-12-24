"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MOODS, MOOD_MAP, isMoodId } from "@/lib/moods";
import { youtubeToSavedTrack } from "@/lib/playlistStorage";
import { useMoodTunes } from "@/context/MoodTunesContext";
import type { YouTubeSearchResponse, YouTubeVideoItem } from "@/lib/types";

function CoverImage({
  src,
  alt,
}: {
  src: string | null;
  alt: string;
}) {
  if (!src) {
    return (
      <div
        className="flex aspect-video w-full items-center justify-center rounded-xl bg-zinc-800 text-3xl text-zinc-500"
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
      className="aspect-video w-full rounded-xl object-cover"
    />
  );
}

export function SearchClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlQuery = searchParams.get("q") ?? "";
  const urlMood = searchParams.get("mood");

  const { setActiveMood, playMedia, openAddToPlaylistModal, currentMedia } =
    useMoodTunes();

  const [inputQuery, setInputQuery] = useState(urlQuery);
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);
  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    setInputQuery(urlQuery);
  }

  const [videos, setVideos] = useState<YouTubeVideoItem[]>([]);
  const [nextPageToken, setNextPageToken] = useState<string | null>(null);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isMoodId(urlMood)) {
      setActiveMood(urlMood);
    }
  }, [urlMood, setActiveMood]);

  const fetchYouTube = useCallback(
    async (q: string, pageToken?: string, append = false) => {
      if (!q.trim()) {
        setVideos([]);
        setNextPageToken(null);
        setTotalResults(0);
        setError(null);
        return;
      }

      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setError(null);
      }

      try {
        const params = new URLSearchParams({ q });
        if (pageToken) params.set("pageToken", pageToken);

        const res = await fetch(`/api/youtube/search?${params.toString()}`);
        const data = (await res.json()) as YouTubeSearchResponse & {
          error?: string;
        };

        if (!res.ok) {
          throw new Error(data.error || "Failed to search YouTube.");
        }

        setVideos((prev) => (append ? [...prev, ...data.items] : data.items));
        setNextPageToken(data.nextPageToken);
        setTotalResults(data.totalResults);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to search YouTube."
        );
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    []
  );

  useEffect(() => {
    const id = window.setTimeout(() => {
      if (!urlQuery.trim()) {
        setVideos([]);
        return;
      }
      void fetchYouTube(urlQuery);
    }, 0);
    return () => window.clearTimeout(id);
  }, [urlQuery, fetchYouTube]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputQuery.trim();
    if (!trimmed) return;
    const params = new URLSearchParams({ q: trimmed });
    if (isMoodId(urlMood)) params.set("mood", urlMood);
    router.push(`/search?${params.toString()}`);
  };

  const handleMoodChip = (moodId: string) => {
    if (!isMoodId(moodId)) return;
    const mood = MOOD_MAP[moodId];
    setActiveMood(mood.id);
    router.push(
      `/search?q=${encodeURIComponent(mood.searchQuery)}&mood=${mood.id}`
    );
  };

  const activeMoodConfig = isMoodId(urlMood) ? MOOD_MAP[urlMood] : null;

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 sm:p-6">
        <form
          onSubmit={handleSubmit}
          role="search"
          className="flex flex-col gap-3 sm:flex-row"
        >
          <label htmlFor="search-page-input" className="sr-only">
            Search songs or music videos on YouTube
          </label>
          <input
            id="search-page-input"
            type="search"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder="Search songs or music videos on YouTube..."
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

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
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

          {activeMoodConfig && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-950 px-3 py-1 text-xs font-medium text-zinc-200">
              <span>{activeMoodConfig.emoji}</span>
              <span>Mood: {activeMoodConfig.label}</span>
            </span>
          )}
        </div>
      </section>

      {!urlQuery.trim() && !loading && (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 p-10 text-center">
          <h1 className="text-xl font-semibold text-white">
            Search music on YouTube
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Enter a song, artist, or mood above to start listening and saving to
            your playlists.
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
              <div className="aspect-video w-full rounded-xl bg-zinc-800" />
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
          <p className="font-semibold text-red-100">
            Could not load YouTube results
          </p>
          <p className="mt-1 text-red-200/90">{error}</p>
        </div>
      )}

      {!loading && !error && urlQuery.trim() && videos.length === 0 && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-10 text-center">
          <p className="text-lg font-semibold text-white">
            No results found for &ldquo;{urlQuery}&rdquo;
          </p>
          <p className="mt-1 text-sm text-zinc-400">
            Try a different keyword, artist name, or mood.
          </p>
        </div>
      )}

      {!loading && !error && videos.length > 0 && (
        <section aria-labelledby="yt-heading" className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 id="yt-heading" className="text-xl font-bold text-white">
              YouTube Music
            </h2>
            <span className="text-xs text-zinc-400">
              Showing {videos.length}
              {totalResults > 0 ? ` of ~${totalResults.toLocaleString()}` : ""}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((video) => {
              const isPlaying = currentMedia?.uri === video.uri;
              return (
                <article
                  key={video.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 transition hover:border-zinc-700"
                >
                  <div className="flex flex-col gap-3">
                    <CoverImage
                      src={video.imageUrl}
                      alt={`${video.name} thumbnail`}
                    />
                    <div className="min-w-0">
                      <h3 className="line-clamp-2 text-base font-semibold text-white">
                        {video.name}
                      </h3>
                      <p className="mt-1 truncate text-sm text-zinc-400">
                        {video.channelTitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        playMedia({
                          uri: video.uri,
                          source: "youtube",
                          title: video.name,
                          subtitle: video.channelTitle,
                          imageUrl: video.imageUrl,
                          spotifyUrl: video.youtubeUrl,
                          type: "video",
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
                        openAddToPlaylistModal(youtubeToSavedTrack(video))
                      }
                      className="rounded-full border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-800"
                    >
                      Add to playlist
                    </button>
                    <a
                      href={video.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-auto text-xs font-medium text-zinc-400 underline underline-offset-4 hover:text-red-400"
                    >
                      Open on YouTube
                    </a>
                  </div>
                </article>
              );
            })}
          </div>

          {nextPageToken && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                disabled={loadingMore}
                onClick={() =>
                  void fetchYouTube(urlQuery, nextPageToken, true)
                }
                className="rounded-full border border-zinc-700 bg-zinc-900 px-6 py-2 text-sm font-medium text-white transition hover:border-zinc-500 disabled:opacity-50"
              >
                {loadingMore ? "Loading..." : "Load more songs (10)"}
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
