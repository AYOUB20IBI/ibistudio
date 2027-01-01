"use client";

import { useEffect } from "react";
import { LEAD_EVENT } from "@/lib/track";
import { setConsent, useConsent } from "./consent";

type Conversions = { lead: string; whatsapp: string; call: string };
type Texts = { title: string; text: string; accept: string; refuse: string };
type TagWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };

const button = "min-h-11 flex-1 rounded-[10px] border border-paper/60 px-4 py-2 text-base font-semibold text-paper transition-colors hover:bg-paper hover:text-ink";

/**
 * Google Analytics and Google Ads. Nothing is loaded and no cookie is set
 * before the visitor accepts. Refusing is as easy as accepting.
 */
export function GoogleTag({ tags, conversions, texts }: { tags: string[]; conversions: Conversions; texts: Texts }) {
  const consent = useConsent();
  const ids = tags.join(",");
  const { lead, whatsapp, call } = conversions;

  useEffect(() => {
    if (consent !== "granted") return;
    const w = window as TagWindow;
    if (!w.gtag) {
      w.dataLayer = w.dataLayer ?? [];
      // gtag.js reads the "arguments" object itself, not an array.
      w.gtag = function gtag() {
        // eslint-disable-next-line prefer-rest-params
        w.dataLayer!.push(arguments);
      };
      w.gtag("consent", "default", { ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted", analytics_storage: "granted" });
      w.gtag("js", new Date());
      const list = ids.split(",");
      for (const id of list) w.gtag("config", id);
      const s = document.createElement("script");
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(list[0])}`;
      document.head.append(s);
    }
    const send = (event: string, params: Record<string, string>, conversion: string) => {
      w.gtag!("event", event, params);
      if (conversion) w.gtag!("event", "conversion", { send_to: conversion });
    };
    const onLead = (e: Event) => send("generate_lead", { form: String((e as CustomEvent).detail) }, lead);
    const onClick = (e: MouseEvent) => {
      const href = (e.target as Element | null)?.closest?.("a[href]")?.getAttribute("href") ?? "";
      if (href.startsWith("https://wa.me/")) send("contact", { method: "whatsapp" }, whatsapp);
      else if (href.startsWith("tel:")) send("contact", { method: "phone" }, call);
      else if (href.startsWith("mailto:")) send("contact", { method: "email" }, "");
    };
    window.addEventListener(LEAD_EVENT, onLead);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener(LEAD_EVENT, onLead);
      document.removeEventListener("click", onClick, true);
    };
  }, [consent, ids, lead, whatsapp, call]);

  if (consent !== "ask") return null;

  const refuse = () => {
    setConsent("denied");
    // The tag cannot be unloaded: start the page again without it.
    if ((window as TagWindow).gtag) window.location.reload();
  };
  return (
    <section aria-label={texts.title} data-consent className="fixed inset-x-3 bottom-3 z-[45] rounded-xl border border-paper/20 bg-ink p-5 text-paper shadow-[0_12px_40px_rgb(0_0_0/0.35)] sm:inset-x-auto sm:left-6 sm:bottom-6 sm:max-w-md">
      <p className="font-display text-lg font-semibold tracking-[-0.02em]">{texts.title}</p>
      <p className="mt-1.5 text-[0.95rem] text-paper/80">{texts.text}</p>
      <div className="mt-4 flex gap-3">
        <button type="button" className={button} onClick={refuse}>{texts.refuse}</button>
        <button type="button" className={button} onClick={() => setConsent("granted")}>{texts.accept}</button>
      </div>
    </section>
  );
}
