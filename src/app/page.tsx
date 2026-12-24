"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MOODS } from "@/lib/moods";
import { useMoodTunes } from "@/context/MoodTunesContext";
import { MediaSource, MoodConfig } from "@/lib/types";
import { Hero3DScene } from "@/components/Hero3DScene";

export default function HomePage() {
  const router = useRouter();
  const { setActiveMood, activeMood } = useMoodTunes();
  const [query, setQuery] = useState("");
  const [source, setSource] = useState<MediaSource>("youtube");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setActiveMood(null);
    router.push(`/search?q=${encodeURIComponent(trimmed)}&source=${source}`);
  };

  const handleMoodClick = (mood: MoodConfig) => {
    setActiveMood(mood.id);
    router.push(
      `/search?q=${encodeURIComponent(mood.searchQuery)}&mood=${mood.id}&source=${source}`
    );
  };

  return (
    <>
      <Hero3DScene />
      <div className="relative z-10 flex flex-col gap-10">
        <section className="relative py-2">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full opacity-20 blur-3xl transition-colors duration-500"
          style={{ backgroundColor: "var(--mood-accent)" }}
        />

        <div className="relative max-w-4xl">
          <h1 className="whitespace-nowrap text-[clamp(1.1rem,3.8vw,3rem)] font-bold tracking-tight text-white">
            Find music that matches your mood.
          </h1>

          <form
            onSubmit={handleSearch}
            role="search"
            className="mt-6 flex flex-col gap-3 sm:flex-row"
          >
            <label htmlFor="home-search-input" className="sr-only">
              Search songs, artists, or albums
            </label>
            <input
              id="home-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search songs, artists, or albums..."
              className="flex-1 rounded-2xl border border-zinc-700/60 bg-transparent px-4 py-3 text-base text-white placeholder-zinc-300 transition focus:border-zinc-300 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-2xl px-6 py-3 text-base font-semibold transition hover:opacity-90"
              style={{
                backgroundColor: "var(--mood-accent)",
                color: "var(--mood-accent-text)",
              }}
            >
              Search
            </button>
          </form>

          <div
            className="mt-3 inline-flex items-center gap-1 rounded-full border border-zinc-700/60 p-0.5"
            role="group"
            aria-label="Music source"
          >
            {(
              [
                { id: "youtube", label: "YouTube" },
                { id: "spotify", label: "Spotify" },
              ] as const
            ).map((item) => {
              const selected = source === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSource(item.id)}
                  className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                    selected
                      ? "text-zinc-950"
                      : "text-zinc-300 hover:text-white"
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
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section aria-labelledby="moods-heading" className="w-full max-w-sm">
        <div className="mb-4 flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <h2
              id="moods-heading"
              className="text-xl font-bold tracking-tight text-white sm:text-2xl"
            >
              Browse by Mood
            </h2>
            <Link
              href="/playlists"
              className="text-xs font-medium underline underline-offset-4 transition hover:text-white"
              style={{ color: "var(--mood-accent)" }}
            >
              My Playlists &rarr;
            </Link>
          </div>
          <p className="text-sm text-zinc-400">
            Pick a mood to search matching songs.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {MOODS.map((mood) => {
            const isSelected = activeMood === mood.id;
            return (
              <button
                key={mood.id}
                type="button"
                onClick={() => handleMoodClick(mood)}
                className={`group flex items-center gap-4 rounded-2xl border bg-transparent p-3.5 text-left transition duration-200 hover:translate-x-1 ${
                  isSelected
                    ? ""
                    : "border-zinc-700/50 hover:border-zinc-500/80"
                }`}
                style={
                  isSelected
                    ? { borderColor: mood.accent }
                    : undefined
                }
              >
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-2xl"
                  style={{
                    backgroundColor: `${mood.accent}22`,
                    border: `1px solid ${mood.accent}55`,
                  }}
                  aria-hidden="true"
                >
                  {mood.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-white">
                      {mood.label}
                    </h3>
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: mood.accent }}
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-0.5 truncate text-xs text-zinc-400">
                    {mood.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
    </>
  );
}
