import type { YouTubeSearchResponse, YouTubeVideoItem } from "./types";

const YOUTUBE_SEARCH_URL = "https://www.googleapis.com/youtube/v3/search";
export const YOUTUBE_PAGE_LIMIT = 10;

export class YouTubeApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code:
      | "MISSING_CREDENTIALS"
      | "INVALID_CREDENTIALS"
      | "QUOTA_EXCEEDED"
      | "UPSTREAM_ERROR"
  ) {
    super(message);
    this.name = "YouTubeApiError";
  }
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'");
}

interface RawYouTubeSearchItem {
  id?: { videoId?: string };
  snippet?: {
    title?: string;
    channelTitle?: string;
    publishedAt?: string;
    thumbnails?: {
      high?: { url?: string };
      medium?: { url?: string };
      default?: { url?: string };
    };
  };
}

interface RawYouTubeResponse {
  items?: RawYouTubeSearchItem[];
  nextPageToken?: string;
  pageInfo?: { totalResults?: number };
  error?: { message?: string; errors?: { reason?: string }[] };
}

export async function searchYouTubeMusic(params: {
  query: string;
  pageToken?: string;
}): Promise<YouTubeSearchResponse> {
  const apiKey = process.env.YOUTUBE_API_KEY?.trim();

  if (!apiKey || apiKey === "your_youtube_data_api_v3_key_here") {
    throw new YouTubeApiError(
      "YouTube API key is not configured. Add YOUTUBE_API_KEY to .env.local.",
      503,
      "MISSING_CREDENTIALS"
    );
  }

  const url = new URL(YOUTUBE_SEARCH_URL);
  url.searchParams.set("part", "snippet");
  url.searchParams.set("type", "video");
  url.searchParams.set("videoCategoryId", "10");
  url.searchParams.set("maxResults", String(YOUTUBE_PAGE_LIMIT));
  url.searchParams.set("q", params.query);
  url.searchParams.set("key", apiKey);
  if (params.pageToken) {
    url.searchParams.set("pageToken", params.pageToken);
  }

  const response = await fetch(url.toString(), { cache: "no-store" });
  const data = (await response.json().catch(() => ({}))) as RawYouTubeResponse;

  if (!response.ok) {
    const reason = data.error?.errors?.[0]?.reason;
    if (response.status === 400 || reason === "keyInvalid") {
      throw new YouTubeApiError(
        "YouTube rejected the configured YOUTUBE_API_KEY.",
        502,
        "INVALID_CREDENTIALS"
      );
    }
    if (response.status === 403 && reason === "quotaExceeded") {
      throw new YouTubeApiError(
        "YouTube Data API daily quota exceeded. Please try again later.",
        429,
        "QUOTA_EXCEEDED"
      );
    }
    throw new YouTubeApiError(
      data.error?.message || `YouTube search failed (HTTP ${response.status}).`,
      502,
      "UPSTREAM_ERROR"
    );
  }

  const items: YouTubeVideoItem[] = (data.items ?? [])
    .filter((item): item is RawYouTubeSearchItem & { id: { videoId: string } } =>
      Boolean(item.id?.videoId)
    )
    .map((item) => {
      const videoId = item.id.videoId;
      const snippet = item.snippet ?? {};
      const thumbs = snippet.thumbnails;
      const imageUrl =
        thumbs?.high?.url ?? thumbs?.medium?.url ?? thumbs?.default?.url ?? null;

      return {
        id: videoId,
        uri: `youtube:video:${videoId}`,
        name: decodeHtmlEntities(snippet.title ?? "Untitled Video"),
        channelTitle: decodeHtmlEntities(
          snippet.channelTitle ?? "YouTube Channel"
        ),
        publishedAt: snippet.publishedAt ?? "",
        imageUrl,
        youtubeUrl: `https://www.youtube.com/watch?v=${videoId}`,
      };
    });

  return {
    query: params.query,
    items,
    nextPageToken: data.nextPageToken ?? null,
    totalResults: data.pageInfo?.totalResults ?? items.length,
  };
}
