"use client";

import React, { useEffect, useRef, useState } from "react";
import { useMoodTunes } from "@/context/MoodTunesContext";
import { MOODS, MOOD_MAP } from "@/lib/moods";
import { MoodId } from "@/lib/types";

export function AddToPlaylistDialog() {
  const {
    playlistModalTrack,
    closeAddToPlaylistModal,
    playlists,
    addTrackToPlaylist,
    createPlaylist,
    activeMood,
  } = useMoodTunes();

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [newName, setNewName] = useState("");
  const [newMood, setNewMood] = useState<MoodId>(activeMood ?? "chill");
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (playlistModalTrack) {
      setNewMood(activeMood ?? "chill");
      setNewName("");
      setFeedback(null);
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [playlistModalTrack, activeMood]);

  // Light-dismiss fallback for browsers without native closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = outside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) {
        dialog.close();
      }
    };

    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  const handleClose = () => {
    if (dialogRef.current) {
      dialogRef.current.returnValue = "";
    }
    closeAddToPlaylistModal();
  };

  const handleAddExisting = (playlistId: string, playlistName: string) => {
    if (!playlistModalTrack) return;
    const alreadyExists = playlists
      .find((p) => p.id === playlistId)
      ?.tracks.some((t) => t.id === playlistModalTrack.id);

    if (alreadyExists) {
      setFeedback(`Already in "${playlistName}".`);
      return;
    }

    addTrackToPlaylist(playlistId, playlistModalTrack);
    setFeedback(`Added to "${playlistName}".`);
    setTimeout(() => {
      closeAddToPlaylistModal();
    }, 550);
  };

  const handleCreateAndAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!playlistModalTrack) return;
    const name = newName.trim();
    if (!name) return;

    const created = createPlaylist(name, newMood);
    addTrackToPlaylist(created.id, playlistModalTrack);
    setNewName("");
    setFeedback(`Created "${created.name}" and added song.`);
    setTimeout(() => {
      closeAddToPlaylistModal();
    }, 550);
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      onClose={handleClose}
      aria-labelledby="add-playlist-dialog-title"
      className="m-auto w-[min(92vw,28rem)] rounded-2xl border border-zinc-800 bg-zinc-950 p-5 text-zinc-100 shadow-2xl"
    >
      {playlistModalTrack && (
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1
                id="add-playlist-dialog-title"
                className="text-lg font-semibold text-white"
              >
                Add to playlist
              </h1>
              <p className="mt-0.5 truncate text-sm text-zinc-400">
                {playlistModalTrack.name} · {playlistModalTrack.artistNames}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="rounded-lg border border-zinc-800 px-2.5 py-1 text-xs font-medium text-zinc-400 transition hover:border-zinc-600 hover:text-white"
              aria-label="Close dialog"
            >
              Close
            </button>
          </div>

          {feedback && (
            <div
              role="status"
              className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-300"
            >
              {feedback}
            </div>
          )}

          <div>
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Your Playlists
            </h2>
            {playlists.length === 0 ? (
              <p className="rounded-xl border border-dashed border-zinc-800 p-3 text-sm text-zinc-400">
                No playlists yet. Create one below.
              </p>
            ) : (
              <ul className="flex max-h-48 flex-col gap-2 overflow-y-auto pr-1">
                {playlists.map((pl) => {
                  const mood = MOOD_MAP[pl.mood];
                  const hasTrack = pl.tracks.some(
                    (t) => t.id === playlistModalTrack.id
                  );
                  return (
                    <li key={pl.id}>
                      <button
                        type="button"
                        onClick={() => handleAddExisting(pl.id, pl.name)}
                        className="flex w-full items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/70 px-3 py-2.5 text-left transition hover:border-zinc-600 hover:bg-zinc-900"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-zinc-100">
                            {pl.name}
                          </p>
                          <p className="text-xs text-zinc-400">
                            {mood.emoji} {mood.label} · {pl.tracks.length}{" "}
                            {pl.tracks.length === 1 ? "song" : "songs"}
                          </p>
                        </div>
                        <span className="ml-3 shrink-0 rounded-full border border-zinc-700 px-2.5 py-1 text-xs font-medium text-zinc-200">
                          {hasTrack ? "Added" : "+ Add"}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <form
            onSubmit={handleCreateAndAdd}
            className="flex flex-col gap-2.5 border-t border-zinc-800 pt-3"
          >
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Create New Playlist
            </h2>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Playlist name..."
              required
              maxLength={60}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-zinc-400 focus:outline-none"
            />
            <div className="flex items-center gap-2">
              <select
                aria-label="Playlist mood"
                value={newMood}
                onChange={(e) => setNewMood(e.target.value as MoodId)}
                className="flex-1 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-zinc-400 focus:outline-none"
              >
                {MOODS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.emoji} {m.label}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="rounded-xl px-4 py-2 text-sm font-semibold transition hover:opacity-90"
                style={{
                  backgroundColor: "var(--mood-accent)",
                  color: "var(--mood-accent-text)",
                }}
              >
                Create & Add
              </button>
            </div>
          </form>
        </div>
      )}
    </dialog>
  );
}
