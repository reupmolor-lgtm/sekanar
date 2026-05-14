"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { DataMode, RefreshInterval, ThemeMode } from "@/lib/types";

interface SettingsState {
  theme: ThemeMode;
  refreshInterval: RefreshInterval;
  dataMode: DataMode;
  setTheme: (theme: ThemeMode) => void;
  setRefreshInterval: (i: RefreshInterval) => void;
  setDataMode: (m: DataMode) => void;
  reset: () => void;
}

const DEFAULT: Omit<SettingsState, "setTheme" | "setRefreshInterval" | "setDataMode" | "reset"> = {
  theme: "dark",
  refreshInterval: "1m",
  dataMode: "live",
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT,
      setTheme: (theme) => set({ theme }),
      setRefreshInterval: (refreshInterval) => set({ refreshInterval }),
      setDataMode: (dataMode) => set({ dataMode }),
      reset: () => set({ ...DEFAULT }),
    }),
    { name: "cwhale.settings.v1" },
  ),
);

export function refreshIntervalToMs(i: RefreshInterval): number | null {
  if (i === "manual") return null;
  if (i === "30s") return 30_000;
  if (i === "1m") return 60_000;
  return 5 * 60_000;
}
