"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MOODS } from "@/lib/moods";
import { useMoodTunes } from "@/context/MoodTunesContext";
import { MoodConfig } from "@/lib/types";

export default function HomePage() {
  const router = useRouter();
  const { setActiveMood, activeMood } = useMoodTunes();
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setActiveMood(null);
    router.push(`/search?q=${encodeURIComponent(trimmed)}&type=all`);
  };

  const handleMoodClick = (mood: MoodConfig) => {
    setActiveMood(mood.id);
    router.push(
      `/search?q=${encodeURIComponent(mood.searchQuery)}&mood=${mood.id}&type=track`
    );
  };

  return (
    <div className="flex flex-col gap-10">
      <section className="relative overflow-hidden rounded-3xl border border-zinc-800/90 bg-gradient-to-br from-zinc-900 via-zinc-950 to-zinc-950 p-6 sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full opacity-20 blur-3xl transition-colors duration-500"
          style={{ backgroundColor: "var(--mood-accent)" }}
        />

        <div className="relative max-w-4xl">
          <p
            className="inline-flex items-center gap-2 rounded-full border border-zinc-700/80 bg-zinc-900/90 px-3 py-1 text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--mood-accent)" }}
          >
            Spotify-Powered Discovery
          </p>
          <h1 className="mt-4 whitespace-nowrap text-[clamp(1.1rem,3.8vw,3rem)] font-bold tracking-tight text-white">
            Find music that matches your mood.
          </h1>
          <p className="mt-3 text-base text-zinc-300 sm:text-lg">
            Search songs, artists, and albums on Spotify, or pick a mood below
            to start listening and build your own browser-saved playlists.
          </p>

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
              className="flex-1 rounded-2xl border border-zinc-700 bg-zinc-900/90 px-4 py-3 text-base text-white placeholder-zinc-400 transition focus:border-zinc-400 focus:outline-none"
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
        </div>
      </section>

      <section aria-labelledby="moods-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="moods-heading"
              className="text-xl font-bold tracking-tight text-white sm:text-2xl"
            >
              Browse by Mood
            </h2>
            <p className="text-sm text-zinc-400">
              Click any mood to search matching songs and shift the site theme.
            </p>
          </div>
          <Link
            href="/playlists"
            className="text-sm font-medium underline underline-offset-4 transition hover:text-white"
            style={{ color: "var(--mood-accent)" }}
          >
            Go to My Playlists &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MOODS.map((mood) => {
            const isSelected = activeMood === mood.id;
            return (
              <button
                key={mood.id}
                type="button"
                onClick={() => handleMoodClick(mood)}
                className={`group flex flex-col justify-between rounded-2xl border p-5 text-left transition duration-200 hover:-translate-y-0.5 ${
                  isSelected
                    ? "bg-zinc-900"
                    : "border-zinc-800 bg-zinc-900/60 hover:border-zinc-600 hover:bg-zinc-900"
                }`}
                style={
                  isSelected
                    ? { borderColor: mood.accent }
                    : undefined
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="flex h-11 w-11 items-center justify-center rounded-xl text-2xl"
                    style={{
                      backgroundColor: `${mood.accent}22`,
                      border: `1px solid ${mood.accent}55`,
                    }}
                    aria-hidden="true"
                  >
                    {mood.emoji}
                  </span>
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: mood.accent }}
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-4">
                  <h3 className="text-lg font-semibold text-white">
                    {mood.label}
                  </h3>
                  <p className="mt-1 text-sm text-zinc-400">
                    {mood.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
