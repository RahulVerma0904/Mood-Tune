import type { Metadata } from "next";
import "./globals.css";
import { MoodTunesProvider } from "@/context/MoodTunesContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PersistentPlayer } from "@/components/PersistentPlayer";
import { AddToPlaylistDialog } from "@/components/AddToPlaylistDialog";

export const metadata: Metadata = {
  title: "MoodTunes — Mood-Driven Music Discovery",
  description:
    "Search songs, artists, and albums by mood, play via Spotify Embed, and organize local playlists.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full dark antialiased">
      <body className="min-h-full flex flex-col bg-[#09090b] text-zinc-100">
        <MoodTunesProvider>
          <Navbar />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-56">
            {children}
          </main>
          <div className="pb-44 sm:pb-48">
            <Footer />
          </div>
          <AddToPlaylistDialog />
          <PersistentPlayer />
        </MoodTunesProvider>
      </body>
    </html>
  );
}
