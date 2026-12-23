"use client";

import React, { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { useMoodTunes } from "@/context/MoodTunesContext";

interface SpotifyEmbedController {
  loadUri: (uri: string) => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  destroy: () => void;
  addListener: (event: string, cb: (e: { data?: unknown }) => void) => void;
}

interface SpotifyIFrameAPI {
  createController: (
    element: HTMLElement,
    options: { width?: string; height?: string; uri: string },
    callback: (controller: SpotifyEmbedController) => void
  ) => void;
}

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (IFrameAPI: SpotifyIFrameAPI) => void;
    __spotifyIFrameAPI?: SpotifyIFrameAPI;
  }
}

export function PersistentPlayer() {
  const { currentMedia } = useMoodTunes();
  const embedContainerRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<SpotifyEmbedController | null>(null);
  const apiRef = useRef<SpotifyIFrameAPI | null>(null);
  const currentUriRef = useRef<string | null>(null);
  const [minimizedForUri, setMinimizedForUri] = useState<string | null>(null);
  const [apiReady, setApiReady] = useState(
    () => typeof window !== "undefined" && Boolean(window.__spotifyIFrameAPI)
  );
  const minimized =
    Boolean(currentMedia) && minimizedForUri === currentMedia?.uri;

  const initOrUpdateController = (uri: string) => {
    const api = apiRef.current;
    const container = embedContainerRef.current;
    if (!api || !container) return;

    if (controllerRef.current) {
      controllerRef.current.loadUri(uri);
      controllerRef.current.play();
      return;
    }

    api.createController(
      container,
      {
        width: "100%",
        height: "152",
        uri,
      },
      (controller) => {
        controllerRef.current = controller;
        controller.play();
      }
    );
  };

  useEffect(() => {
    if (window.__spotifyIFrameAPI) {
      apiRef.current = window.__spotifyIFrameAPI;
    }

    window.onSpotifyIframeApiReady = (IFrameAPI) => {
      window.__spotifyIFrameAPI = IFrameAPI;
      apiRef.current = IFrameAPI;
      setApiReady(true);
      if (currentUriRef.current) {
        initOrUpdateController(currentUriRef.current);
      }
    };

    return () => {
      controllerRef.current?.destroy();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!currentMedia) return;
    currentUriRef.current = currentMedia.uri;
    if (apiReady) {
      initOrUpdateController(currentMedia.uri);
    }
  }, [currentMedia, apiReady]);

  return (
    <>
      <Script
        src="https://open.spotify.com/embed/iframe-api/v1"
        strategy="afterInteractive"
      />
      <aside
        aria-label="Spotify Player"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-800 bg-zinc-950/95 backdrop-blur-md shadow-2xl"
      >
        <div className="mx-auto max-w-6xl px-4 py-2.5">
          {!currentMedia ? (
            <div className="flex flex-wrap items-center justify-between gap-3 py-1 text-sm text-zinc-400">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: "var(--mood-accent)" }}
                />
                <span>
                  Pick any song, artist, or album to play it here via Spotify.
                </span>
              </div>
              <a
                href="https://open.spotify.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 px-3 py-1 text-xs font-medium text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-900"
              >
                Open Spotify
              </a>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-zinc-100">
                    {currentMedia.title}
                    <span className="ml-2 font-normal text-zinc-400">
                      {currentMedia.subtitle}
                    </span>
                  </p>
                  <p className="text-xs text-zinc-400">
                    Visitors not logged in to Spotify in this browser may hear a
                    30-second preview.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={currentMedia.spotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition hover:opacity-90"
                    style={{
                      backgroundColor: "var(--mood-accent)",
                      color: "var(--mood-accent-text)",
                    }}
                  >
                    Open in Spotify
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      setMinimizedForUri((prev) =>
                        prev === currentMedia.uri ? null : currentMedia.uri
                      )
                    }
                    className="rounded-full border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-zinc-500 hover:text-white"
                    aria-expanded={!minimized}
                  >
                    {minimized ? "Expand player" : "Minimize"}
                  </button>
                </div>
              </div>

              <div
                className={
                  minimized
                    ? "h-0 overflow-hidden opacity-0 pointer-events-none"
                    : "w-full overflow-hidden rounded-xl bg-zinc-900"
                }
              >
                <div ref={embedContainerRef} className="w-full" />
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
