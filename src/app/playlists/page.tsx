"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useMoodTunes } from "@/context/MoodTunesContext";
import { MOODS, MOOD_MAP } from "@/lib/moods";
import { formatDuration } from "@/lib/playlistStorage";
import { MoodId } from "@/lib/types";

export default function PlaylistsPage() {
  const {
    playlists,
    playlistsLoaded,
    createPlaylist,
    renamePlaylist,
    updatePlaylistMood,
    deletePlaylist,
    removeTrackFromPlaylist,
    reorderTrackInPlaylist,
    playMedia,
    setActiveMood,
  } = useMoodTunes();

  const [newName, setNewName] = useState("");
  const [newMood, setNewMood] = useState<MoodId>("happy");
  const [filterMood, setFilterMood] = useState<MoodId | "all">("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredPlaylists = useMemo(() => {
    if (filterMood === "all") return playlists;
    return playlists.filter((pl) => pl.mood === filterMood);
  }, [playlists, filterMood]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    createPlaylist(trimmed, newMood);
    setNewName("");
  };

  const startRename = (id: string, currentName: string) => {
    setEditingId(id);
    setEditingName(currentName);
  };

  const saveRename = (id: string) => {
    if (editingName.trim()) {
      renamePlaylist(id, editingName);
    }
    setEditingId(null);
    setEditingName("");
  };

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 sm:p-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            My Playlists
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Saved locally in your browser&apos;s storage — no login required.
          </p>
        </div>

        <form
          onSubmit={handleCreate}
          className="flex flex-col gap-3 sm:flex-row sm:items-center"
        >
          <label htmlFor="new-playlist-name" className="sr-only">
            New playlist name
          </label>
          <input
            id="new-playlist-name"
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New playlist name..."
            required
            maxLength={60}
            className="flex-1 rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-zinc-400 focus:outline-none"
          />
          <select
            aria-label="Choose mood for new playlist"
            value={newMood}
            onChange={(e) => setNewMood(e.target.value as MoodId)}
            className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white focus:border-zinc-400 focus:outline-none"
          >
            {MOODS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.emoji} {m.label}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-xl px-5 py-2.5 text-sm font-semibold transition hover:opacity-90"
            style={{
              backgroundColor: "var(--mood-accent)",
              color: "var(--mood-accent-text)",
            }}
          >
            Create Playlist
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-1.5 pt-1" role="group" aria-label="Filter playlists by mood">
          <button
            type="button"
            onClick={() => {
              setFilterMood("all");
              setActiveMood(null);
            }}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              filterMood === "all"
                ? "text-zinc-950"
                : "border border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-600"
            }`}
            style={
              filterMood === "all"
                ? {
                    backgroundColor: "var(--mood-accent)",
                    color: "var(--mood-accent-text)",
                  }
                : undefined
            }
          >
            All ({playlists.length})
          </button>
          {MOODS.map((m) => {
            const count = playlists.filter((p) => p.mood === m.id).length;
            const selected = filterMood === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setFilterMood(m.id);
                  setActiveMood(m.id);
                }}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  selected
                    ? "text-zinc-950"
                    : "border border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-600"
                }`}
                style={
                  selected
                    ? { backgroundColor: m.accent, color: m.accentText }
                    : undefined
                }
              >
                {m.emoji} {m.label}
                {count > 0 ? ` (${count})` : ""}
              </button>
            );
          })}
        </div>
      </section>

      {!playlistsLoaded ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-8 text-center text-sm text-zinc-400">
          Loading playlists...
        </div>
      ) : filteredPlaylists.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 p-10 text-center">
          <p className="text-lg font-semibold text-white">
            {playlists.length === 0
              ? "You don't have any playlists yet"
              : "No playlists match this mood"}
          </p>
          <p className="mt-1 text-sm text-zinc-400">
            Create a playlist above, or search for songs and click &ldquo;Add
            to playlist&rdquo;.
          </p>
          <Link
            href="/search"
            className="mt-4 inline-block rounded-full px-5 py-2 text-sm font-semibold transition hover:opacity-90"
            style={{
              backgroundColor: "var(--mood-accent)",
              color: "var(--mood-accent-text)",
            }}
          >
            Search Songs
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {filteredPlaylists.map((playlist) => {
            const mood = MOOD_MAP[playlist.mood];
            const isEditing = editingId === playlist.id;
            const isConfirmingDelete = confirmDeleteId === playlist.id;

            return (
              <section
                key={playlist.id}
                className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
                  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                    {isEditing ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          saveRename(playlist.id);
                        }}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          autoFocus
                          maxLength={60}
                          className="rounded-lg border border-zinc-600 bg-zinc-950 px-3 py-1.5 text-sm font-semibold text-white focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-950"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-lg border border-zinc-700 px-2.5 py-1.5 text-xs text-zinc-300"
                        >
                          Cancel
                        </button>
                      </form>
                    ) : (
                      <>
                        <h2 className="truncate text-xl font-bold text-white">
                          {playlist.name}
                        </h2>
                        <span
                          className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold"
                          style={{
                            backgroundColor: `${mood.accent}22`,
                            color: mood.accent,
                            border: `1px solid ${mood.accent}55`,
                          }}
                        >
                          {mood.emoji} {mood.label}
                        </span>
                        <span className="text-xs text-zinc-400">
                          {playlist.tracks.length}{" "}
                          {playlist.tracks.length === 1 ? "song" : "songs"}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={`Change mood for ${playlist.name}`}
                      value={playlist.mood}
                      onChange={(e) =>
                        updatePlaylistMood(
                          playlist.id,
                          e.target.value as MoodId
                        )
                      }
                      className="rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none"
                    >
                      {MOODS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.emoji} {m.label}
                        </option>
                      ))}
                    </select>

                    {!isEditing && (
                      <button
                        type="button"
                        onClick={() => startRename(playlist.id, playlist.name)}
                        className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-500"
                      >
                        Rename
                      </button>
                    )}

                    {isConfirmingDelete ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            deletePlaylist(playlist.id);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg border border-zinc-700 px-2.5 py-1.5 text-xs text-zinc-300"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(playlist.id)}
                        className="rounded-lg border border-red-900/60 px-3 py-1.5 text-xs font-medium text-red-300 transition hover:border-red-500 hover:bg-red-950/40"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>

                {playlist.tracks.length === 0 ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-zinc-800 p-4 text-sm text-zinc-400">
                    <span>No songs in this playlist yet.</span>
                    <Link
                      href={`/search?q=${encodeURIComponent(mood.searchQuery)}&mood=${mood.id}&type=track`}
                      className="text-xs font-semibold underline underline-offset-4"
                      style={{ color: mood.accent }}
                    >
                      Find {mood.label} songs &rarr;
                    </Link>
                  </div>
                ) : (
                  <ul className="flex flex-col gap-2">
                    {playlist.tracks.map((track, idx) => (
                      <li
                        key={track.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800/80 bg-zinc-950/80 p-3"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <span className="w-5 text-center text-xs font-mono text-zinc-500">
                            {idx + 1}
                          </span>
                          {track.imageUrl ? (
                            <img
                              src={track.imageUrl}
                              alt={`${track.name} cover`}
                              className="h-12 w-12 shrink-0 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-zinc-800 text-zinc-500">
                              ♪
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-white">
                              {track.name}
                            </p>
                            <p className="truncate text-xs text-zinc-400">
                              {track.artistNames}
                              {track.durationMs > 0
                                ? ` · ${formatDuration(track.durationMs)}`
                                : ""}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              playMedia({
                                uri: track.uri,
                                source:
                                  track.source ??
                                  (track.uri.startsWith("youtube:video:")
                                    ? "youtube"
                                    : "spotify"),
                                title: track.name,
                                subtitle: track.artistNames,
                                imageUrl: track.imageUrl,
                                spotifyUrl: track.spotifyUrl,
                                type: "track",
                              })
                            }
                            className="rounded-full px-3 py-1 text-xs font-semibold transition hover:opacity-90"
                            style={{
                              backgroundColor: "var(--mood-accent)",
                              color: "var(--mood-accent-text)",
                            }}
                          >
                            Play
                          </button>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() =>
                              reorderTrackInPlaylist(playlist.id, idx, idx - 1)
                            }
                            aria-label={`Move ${track.name} up`}
                            className="rounded-lg border border-zinc-700 px-2 py-1 text-xs text-zinc-300 transition hover:border-zinc-500 disabled:opacity-35"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            disabled={idx === playlist.tracks.length - 1}
                            onClick={() =>
                              reorderTrackInPlaylist(playlist.id, idx, idx + 1)
                            }
                            aria-label={`Move ${track.name} down`}
                            className="rounded-lg border border-zinc-700 px-2 py-1 text-xs text-zinc-300 transition hover:border-zinc-500 disabled:opacity-35"
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              removeTrackFromPlaylist(playlist.id, track.id)
                            }
                            aria-label={`Remove ${track.name} from ${playlist.name}`}
                            className="rounded-lg border border-zinc-700 px-2.5 py-1 text-xs text-zinc-300 transition hover:border-red-500 hover:text-red-300"
                          >
                            Remove
                          </button>
                          <a
                            href={track.spotifyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ml-1 text-xs text-zinc-400 underline underline-offset-4 hover:text-[#1DB954]"
                          >
                            {track.source === "youtube" ||
                            track.uri.startsWith("youtube:video:")
                              ? "YouTube"
                              : "Spotify"}
                          </a>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
