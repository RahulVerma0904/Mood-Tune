"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMoodTunes } from "@/context/MoodTunesContext";
import { MOOD_MAP } from "@/lib/moods";

export function Navbar() {
  const pathname = usePathname();
  const { activeMood, playlists } = useMoodTunes();
  const moodConfig = activeMood ? MOOD_MAP[activeMood] : null;

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/search", label: "Search" },
    {
      href: "/playlists",
      label: `My Playlists${playlists.length > 0 ? ` (${playlists.length})` : ""}`,
    },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-800/90 bg-zinc-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-white"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-sm font-black"
            style={{
              backgroundColor: "var(--mood-accent)",
              color: "var(--mood-accent-text)",
            }}
          >
            ♪
          </span>
          <span>MoodTunes</span>
        </Link>

        <nav aria-label="Primary navigation" className="flex items-center gap-1.5 sm:gap-2">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  isActive
                    ? "text-zinc-950"
                    : "text-zinc-300 hover:bg-zinc-900 hover:text-white"
                }`}
                style={
                  isActive
                    ? {
                        backgroundColor: "var(--mood-accent)",
                        color: "var(--mood-accent-text)",
                      }
                    : undefined
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {moodConfig && (
          <div className="hidden items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/90 px-3 py-1 text-xs font-medium text-zinc-200 md:flex">
            <span aria-hidden="true">{moodConfig.emoji}</span>
            <span>{moodConfig.label} mood</span>
          </div>
        )}
      </div>
    </header>
  );
}
