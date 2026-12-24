"use client";

import React, { useState } from "react";
import { useMoodTunes } from "@/context/MoodTunesContext";

export function PersistentPlayer() {
  const { currentMedia, stopMedia } = useMoodTunes();
  const [minimizedForUri, setMinimizedForUri] = useState<string | null>(null);

  if (!currentMedia) return null;

  const minimized = minimizedForUri === currentMedia.uri;
  const videoId = currentMedia.uri.replace("youtube:video:", "");

  return (
    <aside
      aria-label="YouTube Player"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-800 bg-zinc-950/95 backdrop-blur-md shadow-2xl"
    >
      <div className="mx-auto max-w-6xl px-4 py-2.5">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-zinc-100">
                {currentMedia.title}
                <span className="ml-2 font-normal text-zinc-400">
                  {currentMedia.subtitle}
                </span>
              </p>
              <p className="text-xs text-zinc-400">
                Playing via YouTube Embed.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={currentMedia.spotifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition hover:opacity-90"
                style={{
                  backgroundColor: "var(--mood-accent)",
                  color: "var(--mood-accent-text)",
                }}
              >
                Open on YouTube
              </a>
              <button
                type="button"
                onClick={() =>
                  setMinimizedForUri((prev) =>
                    prev === currentMedia.uri ? null : currentMedia.uri
                  )
                }
                className="rounded-full border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-zinc-500 hover:text-white"
                aria-expanded={!minimized}
              >
                {minimized ? "Expand player" : "Minimize"}
              </button>
              <button
                type="button"
                onClick={stopMedia}
                aria-label="Close player"
                className="rounded-full border border-zinc-700 px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-zinc-500 hover:text-white"
              >
                ✕
              </button>
            </div>
          </div>

          <div
            className={
              minimized
                ? "h-0 overflow-hidden opacity-0 pointer-events-none"
                : "w-full overflow-hidden rounded-xl bg-zinc-900"
            }
          >
            <iframe
              key={videoId}
              src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`}
              title={currentMedia.title}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              className="h-[180px] w-full border-0"
            />
          </div>
        </div>
      </div>
    </aside>
  );
}
