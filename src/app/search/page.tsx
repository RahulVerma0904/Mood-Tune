import React, { Suspense } from "react";
import { SearchClient } from "@/components/SearchClient";

export default function SearchPage() {
  return (
    <div className="mx-auto w-full max-w-6xl">
      <Suspense
        fallback={
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 text-center text-sm text-zinc-400">
            Loading search...
          </div>
        }
      >
        <SearchClient />
      </Suspense>
    </div>
  );
}
