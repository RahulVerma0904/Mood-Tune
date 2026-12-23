"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { MOOD_MAP } from "@/lib/moods";
import {
  createPlaylistRecord,
  loadPlaylistsFromStorage,
  reorderList,
  savePlaylistsToStorage,
} from "@/lib/playlistStorage";
import {
  MoodId,
  PlayableMedia,
  Playlist,
  SavedTrack,
} from "@/lib/types";

interface MoodTunesContextValue {
  activeMood: MoodId | null;
  setActiveMood: (mood: MoodId | null) => void;
  currentMedia: PlayableMedia | null;
  playMedia: (media: PlayableMedia) => void;
  stopMedia: () => void;
  playlists: Playlist[];
  playlistsLoaded: boolean;
  createPlaylist: (name: string, mood: MoodId) => Playlist;
  renamePlaylist: (id: string, name: string) => void;
  updatePlaylistMood: (id: string, mood: MoodId) => void;
  deletePlaylist: (id: string) => void;
  addTrackToPlaylist: (playlistId: string, track: SavedTrack) => boolean;
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => void;
  reorderTrackInPlaylist: (
    playlistId: string,
    fromIndex: number,
    toIndex: number
  ) => void;
  playlistModalTrack: SavedTrack | null;
  openAddToPlaylistModal: (track: SavedTrack) => void;
  closeAddToPlaylistModal: () => void;
}

const MoodTunesContext = createContext<MoodTunesContextValue | null>(null);

const DEFAULT_ACCENT = "#1db954";
const DEFAULT_ACCENT_TEXT = "#09090b";

export function MoodTunesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [activeMood, setActiveMoodState] = useState<MoodId | null>(null);
  const [currentMedia, setCurrentMedia] = useState<PlayableMedia | null>(null);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [playlistsLoaded, setPlaylistsLoaded] = useState(false);
  const [playlistModalTrack, setPlaylistModalTrack] =
    useState<SavedTrack | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setPlaylists(loadPlaylistsFromStorage());
      setPlaylistsLoaded(true);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (playlistsLoaded) {
      savePlaylistsToStorage(playlists);
    }
  }, [playlists, playlistsLoaded]);

  useEffect(() => {
    const root = document.documentElement;
    if (activeMood && MOOD_MAP[activeMood]) {
      const mood = MOOD_MAP[activeMood];
      root.style.setProperty("--mood-accent", mood.accent);
      root.style.setProperty("--mood-accent-text", mood.accentText);
    } else {
      root.style.setProperty("--mood-accent", DEFAULT_ACCENT);
      root.style.setProperty("--mood-accent-text", DEFAULT_ACCENT_TEXT);
    }
  }, [activeMood]);

  const setActiveMood = useCallback((mood: MoodId | null) => {
    setActiveMoodState(mood);
  }, []);

  const playMedia = useCallback((media: PlayableMedia) => {
    setCurrentMedia(media);
  }, []);

  const stopMedia = useCallback(() => {
    setCurrentMedia(null);
  }, []);

  const createPlaylist = useCallback((name: string, mood: MoodId) => {
    const created = createPlaylistRecord(name, mood);
    setPlaylists((prev) => [created, ...prev]);
    return created;
  }, []);

  const renamePlaylist = useCallback((id: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setPlaylists((prev) =>
      prev.map((pl) =>
        pl.id === id ? { ...pl, name: trimmed, updatedAt: Date.now() } : pl
      )
    );
  }, []);

  const updatePlaylistMood = useCallback((id: string, mood: MoodId) => {
    setPlaylists((prev) =>
      prev.map((pl) =>
        pl.id === id ? { ...pl, mood, updatedAt: Date.now() } : pl
      )
    );
  }, []);

  const deletePlaylist = useCallback((id: string) => {
    setPlaylists((prev) => prev.filter((pl) => pl.id !== id));
  }, []);

  const addTrackToPlaylist = useCallback(
    (playlistId: string, track: SavedTrack) => {
      let added = false;
      setPlaylists((prev) =>
        prev.map((pl) => {
          if (pl.id !== playlistId) return pl;
          if (pl.tracks.some((t) => t.id === track.id)) {
            return pl;
          }
          added = true;
          return {
            ...pl,
            tracks: [...pl.tracks, track],
            updatedAt: Date.now(),
          };
        })
      );
      return added;
    },
    []
  );

  const removeTrackFromPlaylist = useCallback(
    (playlistId: string, trackId: string) => {
      setPlaylists((prev) =>
        prev.map((pl) =>
          pl.id === playlistId
            ? {
                ...pl,
                tracks: pl.tracks.filter((t) => t.id !== trackId),
                updatedAt: Date.now(),
              }
            : pl
        )
      );
    },
    []
  );

  const reorderTrackInPlaylist = useCallback(
    (playlistId: string, fromIndex: number, toIndex: number) => {
      setPlaylists((prev) =>
        prev.map((pl) =>
          pl.id === playlistId
            ? {
                ...pl,
                tracks: reorderList(pl.tracks, fromIndex, toIndex),
                updatedAt: Date.now(),
              }
            : pl
        )
      );
    },
    []
  );

  const openAddToPlaylistModal = useCallback((track: SavedTrack) => {
    setPlaylistModalTrack(track);
  }, []);

  const closeAddToPlaylistModal = useCallback(() => {
    setPlaylistModalTrack(null);
  }, []);

  const value = useMemo<MoodTunesContextValue>(
    () => ({
      activeMood,
      setActiveMood,
      currentMedia,
      playMedia,
      stopMedia,
      playlists,
      playlistsLoaded,
      createPlaylist,
      renamePlaylist,
      updatePlaylistMood,
      deletePlaylist,
      addTrackToPlaylist,
      removeTrackFromPlaylist,
      reorderTrackInPlaylist,
      playlistModalTrack,
      openAddToPlaylistModal,
      closeAddToPlaylistModal,
    }),
    [
      activeMood,
      setActiveMood,
      currentMedia,
      playMedia,
      stopMedia,
      playlists,
      playlistsLoaded,
      createPlaylist,
      renamePlaylist,
      updatePlaylistMood,
      deletePlaylist,
      addTrackToPlaylist,
      removeTrackFromPlaylist,
      reorderTrackInPlaylist,
      playlistModalTrack,
      openAddToPlaylistModal,
      closeAddToPlaylistModal,
    ]
  );

  return (
    <MoodTunesContext.Provider value={value}>
      {children}
    </MoodTunesContext.Provider>
  );
}

export function useMoodTunes(): MoodTunesContextValue {
  const ctx = useContext(MoodTunesContext);
  if (!ctx) {
    throw new Error("useMoodTunes must be used within MoodTunesProvider");
  }
  return ctx;
}
