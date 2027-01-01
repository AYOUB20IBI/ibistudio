"use client";

import { useSyncExternalStore } from "react";

export type Consent = "granted" | "denied" | "ask";

const KEY = "ib-consent";
const CHANGE = "ib:consent";
/** Used when the browser blocks storage: the choice then lasts for the visit. */
let memory: Consent = "ask";

function read(): Consent {
  try {
    const v = localStorage.getItem(KEY);
    return v === "granted" || v === "denied" ? v : memory;
  } catch {
    return memory;
  }
}

export function setConsent(value: Consent) {
  memory = value;
  try {
    if (value === "ask") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, value);
  } catch {}
  window.dispatchEvent(new Event(CHANGE));
}

function subscribe(cb: () => void) {
  window.addEventListener(CHANGE, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(CHANGE, cb);
    window.removeEventListener("storage", cb);
  };
}

/** null while rendering on the server. */
export const useConsent = () => useSyncExternalStore<Consent | null>(subscribe, read, () => null);
