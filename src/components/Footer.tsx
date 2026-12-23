"use client";

import React from "react";
import { useMoodTunes } from "@/context/MoodTunesContext";

export function Footer() {
  const { currentMedia } = useMoodTunes();

  return (
    <footer
      className={`border-t border-zinc-800/80 bg-zinc-950/70 py-6 text-center text-xs text-zinc-400 ${
        currentMedia ? "pb-52 sm:pb-56" : ""
      }`}
    >
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 sm:flex-row">
        <p>
          MoodTunes — Mood-driven music discovery &amp; local playlists (stored
          in your browser).
        </p>
        <p className="flex items-center gap-1.5">
          <span>Music search &amp; playback powered by</span>
          <a
            href="https://open.spotify.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#1DB954] underline underline-offset-4 hover:opacity-90"
          >
            Spotify
          </a>
        </p>
      </div>
    </footer>
  );
}
