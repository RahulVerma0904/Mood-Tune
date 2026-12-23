"use client";

import React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MOODS } from "@/lib/moods";
import { useMoodTunes } from "@/context/MoodTunesContext";
import { MoodConfig } from "@/lib/types";
import { Hero3DScene } from "@/components/Hero3DScene";

export default function HomePage() {
  const router = useRouter();
  const { setActiveMood, activeMood } = useMoodTunes();

  const handleMoodClick = (mood: MoodConfig) => {
    setActiveMood(mood.id);
    router.push(
      `/search?q=${encodeURIComponent(mood.searchQuery)}&mood=${mood.id}&type=track`
    );
  };

  return (
    <>
      <Hero3DScene />
      <div className="relative z-10 flex flex-col gap-10 pt-56 sm:pt-72">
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
    </>
  );
}
