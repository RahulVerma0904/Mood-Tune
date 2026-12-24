import { NextRequest, NextResponse } from "next/server";
import { searchYouTubeMusic, YouTubeApiError } from "@/lib/youtube";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const pageToken = searchParams.get("pageToken")?.trim() || undefined;

  if (!q) {
    return NextResponse.json(
      { error: "Please enter a search query.", code: "INVALID_QUERY" },
      { status: 400 }
    );
  }

  try {
    const result = await searchYouTubeMusic({ query: q, pageToken });
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof YouTubeApiError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status }
      );
    }
    return NextResponse.json(
      {
        error: "Unexpected error while searching YouTube.",
        code: "UPSTREAM_ERROR",
      },
      { status: 502 }
    );
  }
}
