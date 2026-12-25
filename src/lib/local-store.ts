"use client";

import { useSyncExternalStore } from "react";

export type LocalStore<T> = {
  /** The current value (loaded from the browser on first use). */
  get: () => T;
  /** Replaces the value, saves it and updates every component that shows it. */
  set: (next: T) => void;
  subscribe: (onChange: () => void) => () => void;
  /** What the server and the first render before hydration see: always the empty value. */
  getServer: () => T;
};

/**
 * A value kept in the browser's localStorage and shared by every component, and every open tab,
 * that shows it. Used by the cart and the wishlist.
 *
 * `parse` turns whatever is stored (which may come from an older version of the site, be edited
 * by hand or be corrupt) into a valid value. If storage is blocked (some private-browsing modes)
 * or full, everything still works for the current visit; it just isn't remembered.
 */
export function createLocalStore<T>(key: string, parse: (raw: unknown) => T, empty: T): LocalStore<T> {
  let value = empty;
  let loaded = false;
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((l) => l());

  const read = (): T => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? empty : parse(JSON.parse(raw));
    } catch {
      return empty; // storage blocked, or not valid JSON
    }
  };

  const load = () => {
    if (loaded || typeof window === "undefined") return;
    loaded = true;
    value = read();
    // another tab changed it (a null key means that tab cleared all storage)
    window.addEventListener("storage", (e) => {
      if (e.key !== key && e.key !== null) return;
      value = read();
      emit();
    });
  };

  return {
    get() {
      load();
      return value;
    },
    set(next) {
      load();
      if (next === value) return;
      value = next;
      try {
        window.localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* storage blocked or full: kept for this visit only */
      }
      emit();
    },
    subscribe(onChange) {
      load();
      listeners.add(onChange);
      return () => {
        listeners.delete(onChange);
      };
    },
    getServer: () => empty,
  };
}

/** Reads a LocalStore in a component and re-renders when it changes. */
export function useLocalStore<T>(store: LocalStore<T>): T {
  return useSyncExternalStore(store.subscribe, store.get, store.getServer);
}
