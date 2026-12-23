import type { MoodConfig, MoodId } from "./types";

export const MOODS: MoodConfig[] = [
  {
    id: "happy",
    label: "Happy",
    description: "Uplifting pop, feel-good anthems, bright energy",
    searchQuery: "happy feel good upbeat",
    accent: "#facc15",
    accentText: "#09090b",
    emoji: "☀️",
  },
  {
    id: "sad",
    label: "Sad",
    description: "Heartbreak ballads, acoustic & melancholic indie",
    searchQuery: "sad acoustic heartbreak",
    accent: "#60a5fa",
    accentText: "#09090b",
    emoji: "🌧️",
  },
  {
    id: "romantic",
    label: "Romantic",
    description: "Love songs, warm R&B, late-night slow jams",
    searchQuery: "romantic love r&b",
    accent: "#f472b6",
    accentText: "#09090b",
    emoji: "💖",
  },
  {
    id: "gym",
    label: "Gym",
    description: "High-tempo hip-hop, EDM, rock gym fuel",
    searchQuery: "gym workout hype energy",
    accent: "#fb923c",
    accentText: "#09090b",
    emoji: "⚡",
  },
];

export const MOOD_MAP: Record<MoodId, MoodConfig> = MOODS.reduce(
  (acc, mood) => {
    acc[mood.id] = mood;
    return acc;
  },
  {} as Record<MoodId, MoodConfig>
);

export function isMoodId(value: string | null | undefined): value is MoodId {
  return Boolean(value && value in MOOD_MAP);
}
