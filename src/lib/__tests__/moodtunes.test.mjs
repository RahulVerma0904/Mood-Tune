import test from "node:test";
import assert from "node:assert/strict";
import { MOODS, isMoodId } from "../moods.ts";
import {
  createPlaylistRecord,
  formatDuration,
  reorderList,
  toSavedTrack,
} from "../playlistStorage.ts";

test("MOODS contains all 8 required moods", () => {
  const labels = MOODS.map((m) => m.label);
  assert.deepEqual(labels, [
    "Happy",
    "Sad",
    "Romantic",
    "Chill",
    "Workout",
    "Focus",
    "Party",
    "Sleep",
  ]);
  for (const mood of MOODS) {
    assert.equal(isMoodId(mood.id), true);
    assert.ok(mood.searchQuery.length > 0);
    assert.match(mood.accent, /^#[0-9a-f]{6}$/i);
  }
});

test("reorderList moves items accurately and ignores invalid indices", () => {
  assert.deepEqual(reorderList(["a", "b", "c"], 0, 2), ["b", "c", "a"]);
  assert.deepEqual(reorderList(["a", "b", "c"], 2, 1), ["a", "c", "b"]);
  assert.deepEqual(reorderList(["a", "b", "c"], -1, 1), ["a", "b", "c"]);
  assert.deepEqual(reorderList(["a", "b", "c"], 0, 5), ["a", "b", "c"]);
});

test("toSavedTrack stores only minimal track metadata", () => {
  const saved = toSavedTrack({
    id: "123",
    uri: "spotify:track:123",
    name: "Test Song",
    artists: [
      {
        id: "a1",
        name: "Artist 1",
        spotifyUrl: "https://open.spotify.com/artist/a1",
      },
    ],
    artistNames: "Artist 1",
    albumName: "Test Album",
    albumUrl: "https://open.spotify.com/album/al1",
    imageUrl: "https://i.scdn.co/image/test",
    durationMs: 185000,
    spotifyUrl: "https://open.spotify.com/track/123",
  });

  assert.deepEqual(Object.keys(saved).sort(), [
    "albumName",
    "artistNames",
    "durationMs",
    "id",
    "imageUrl",
    "name",
    "spotifyUrl",
    "uri",
  ]);
  assert.equal(saved.id, "123");
});

test("formatDuration formats milliseconds as m:ss", () => {
  assert.equal(formatDuration(185000), "3:05");
  assert.equal(formatDuration(0), "");
});

test("createPlaylistRecord creates valid playlist", () => {
  const pl = createPlaylistRecord("  Late Night  ", "chill");
  assert.equal(pl.name, "Late Night");
  assert.equal(pl.mood, "chill");
  assert.deepEqual(pl.tracks, []);
  assert.ok(pl.id.length > 0);
});
