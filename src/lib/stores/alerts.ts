"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AlertCategory, AlertItem } from "@/lib/types";

export interface AlertSettings {
  minWhaleUsd: number;
  enabledCategories: Record<AlertCategory, boolean>;
  watchedTokens: string[];
  watchedExchanges: string[];
  stablecoinDepegThreshold: number; // e.g. 0.01 = 1%
  toastEnabled: boolean;
}

interface AlertsState {
  items: AlertItem[];
  settings: AlertSettings;
  push: (item: AlertItem) => void;
  markAllRead: () => void;
  clear: () => void;
  updateSettings: (patch: Partial<AlertSettings>) => void;
  toggleCategory: (category: AlertCategory) => void;
  resetSettings: () => void;
  reset: () => void;
}

const DEFAULT_SETTINGS: AlertSettings = {
  minWhaleUsd: 5_000_000,
  enabledCategories: {
    whale_transfer: true,
    exchange_deposit: true,
    exchange_withdrawal: true,
    stablecoin_depeg: true,
    btc_volatility: true,
    eth_volatility: true,
    unusual_volume: true,
  },
  watchedTokens: ["BTC", "ETH", "USDT", "USDC"],
  watchedExchanges: ["Binance", "Coinbase"],
  stablecoinDepegThreshold: 0.01,
  toastEnabled: true,
};

export const useAlertsStore = create<AlertsState>()(
  persist(
    (set) => ({
      items: [],
      settings: DEFAULT_SETTINGS,
      push: (item) =>
        set((state) => ({ items: [item, ...state.items].slice(0, 200) })),
      markAllRead: () =>
        set((state) => ({ items: state.items.map((i) => ({ ...i, read: true })) })),
      clear: () => set({ items: [] }),
      updateSettings: (patch) =>
        set((state) => ({ settings: { ...state.settings, ...patch } })),
      toggleCategory: (category) =>
        set((state) => ({
          settings: {
            ...state.settings,
            enabledCategories: {
              ...state.settings.enabledCategories,
              [category]: !state.settings.enabledCategories[category],
            },
          },
        })),
      resetSettings: () => set({ settings: DEFAULT_SETTINGS }),
      reset: () => set({ items: [], settings: DEFAULT_SETTINGS }),
    }),
    {
      name: "cwhale.alerts.v1",
      partialize: (state) => ({ items: state.items, settings: state.settings }),
    },
  ),
);
