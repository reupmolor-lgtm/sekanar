"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSettingsStore, refreshIntervalToMs } from "@/lib/stores/settings";

export interface SafeFetchResult<T> {
  data: T;
  loading: boolean;
  error: string | null;
  isFallback: boolean;
  refresh: () => void;
  lastUpdated: Date | null;
}

export interface SafeFetchOptions<T> {
  loader: () => Promise<{ data: T; ok: boolean; isFallback?: boolean }>;
  fallback: T;
  intervalKey?: string; // not used directly but lets caller debug
  enabled?: boolean;
}

export function useSafeFetch<T>({
  loader,
  fallback,
  enabled = true,
}: SafeFetchOptions<T>): SafeFetchResult<T> {
  const [data, setData] = useState<T>(fallback);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isFallback, setIsFallback] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const refreshInterval = useSettingsStore((s) => s.refreshInterval);
  const dataMode = useSettingsStore((s) => s.dataMode);
  const requestId = useRef(0);

  const run = useCallback(async () => {
    if (!enabled) return;
    if (dataMode === "demo") {
      setData(fallback);
      setIsFallback(true);
      setError(null);
      setLastUpdated(new Date());
      return;
    }
    const id = ++requestId.current;
    setLoading(true);
    try {
      const res = await loader();
      if (id !== requestId.current) return;
      setData(res.data);
      setIsFallback(!res.ok || !!res.isFallback);
      setError(res.ok ? null : "Using fallback data");
    } catch (err) {
      if (id !== requestId.current) return;
      const msg = err instanceof Error ? err.message : "Unknown error";
      setError(msg);
      setData(fallback);
      setIsFallback(true);
    } finally {
      if (id === requestId.current) {
        setLoading(false);
        setLastUpdated(new Date());
      }
    }
  }, [loader, fallback, enabled, dataMode]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    run();
  }, [run]);

  useEffect(() => {
    const ms = refreshIntervalToMs(refreshInterval);
    if (!ms || !enabled) return;
    const id = setInterval(() => {
      run();
    }, ms);
    return () => clearInterval(id);
  }, [refreshInterval, run, enabled]);

  return { data, loading, error, isFallback, refresh: run, lastUpdated };
}
