import { NextRequest, NextResponse } from "next/server";
import {
  searchSpotify,
  SearchType,
  SpotifyApiError,
} from "@/lib/spotify";

const VALID_TYPES = new Set<SearchType>(["track", "artist", "album", "all"]);

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const rawType = (searchParams.get("type") ?? "all") as SearchType;
  const rawOffset = Number(searchParams.get("offset") ?? "0");

  if (!q) {
    return NextResponse.json(
      { error: "Please enter a search query.", code: "INVALID_QUERY" },
      { status: 400 }
    );
  }

  const type: SearchType = VALID_TYPES.has(rawType) ? rawType : "all";
  const offset = Number.isFinite(rawOffset) && rawOffset >= 0 ? rawOffset : 0;

  try {
    const result = await searchSpotify({ query: q, type, offset });
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof SpotifyApiError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status }
      );
    }

    return NextResponse.json(
      {
        error: "Unexpected error while searching Spotify.",
        code: "UPSTREAM_ERROR",
      },
      { status: 502 }
    );
  }
}
