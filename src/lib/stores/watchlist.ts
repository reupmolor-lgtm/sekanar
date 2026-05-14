"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { WatchlistEntry } from "@/lib/types";

interface WatchlistState {
  items: WatchlistEntry[];
  add: (entry: Omit<WatchlistEntry, "addedAt">) => void;
  remove: (id: string) => void;
  update: (id: string, patch: Partial<WatchlistEntry>) => void;
  clear: () => void;
  has: (id: string) => boolean;
}

export const useWatchlistStore = create<WatchlistState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (entry) =>
        set((state) => {
          if (state.items.some((i) => i.id === entry.id)) return state;
          return { items: [{ ...entry, addedAt: new Date().toISOString() }, ...state.items] };
        }),
      remove: (id) => set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
      update: (id, patch) =>
        set((state) => ({
          items: state.items.map((i) => (i.id === id ? { ...i, ...patch } : i)),
        })),
      clear: () => set({ items: [] }),
      has: (id) => get().items.some((i) => i.id === id),
    }),
    {
      name: "cwhale.watchlist.v1",
    },
  ),
);
