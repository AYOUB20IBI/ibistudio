"use client";

import { setConsent } from "./consent";

export function ConsentLink({ label, className }: { label: string; className?: string }) {
  return <button type="button" className={className} onClick={() => setConsent("ask")}>{label}</button>;
}
