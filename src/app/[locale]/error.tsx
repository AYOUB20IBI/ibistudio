"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/brand/graphics";

type Props = {
  error: unknown;
  /** Re-fetches and re-renders the segment (Next 16). */
  retry?: () => void;
  unstable_retry?: () => void;
  reset: () => void;
};

// Errors already auto-retried in this tab, so a persistent failure doesn't loop.
const autoRetried = new Set<string>();

export default function ErrorBoundary({ error, retry, unstable_retry, reset }: Props) {
  const t = useTranslations("common");
  const again = retry ?? unstable_retry ?? reset;
  const digest = error instanceof Error && "digest" in error ? String((error as { digest?: unknown }).digest ?? "") : "";
  const key = `${typeof window === "undefined" ? "" : window.location.pathname}|${digest}`;
  const [retrying, setRetrying] = useState(() => !autoRetried.has(key));

  useEffect(() => {
    console.error(digest || "client-error");
    // Most failures here are transient (cold start, network): retry once silently.
    if (autoRetried.has(key)) return;
    autoRetried.add(key);
    const id = window.setTimeout(() => {
      again();
      setRetrying(false);
    }, 600);
    return () => window.clearTimeout(id);
  }, [again, digest, key]);

  return (
    <section className="container-site grid min-h-[70vh] content-center pb-20 pt-[calc(var(--header-h)+4rem)]" aria-busy={retrying}>
      {retrying ? (
        <div className="h-2 w-40 animate-pulse bg-line" aria-hidden />
      ) : (
        <>
          <Label className="mb-6">{t("errorLabel")}</Label>
          <h1 className="text-h1">{t("errorTitle")}</h1>
          <p className="mt-6 max-w-lg text-lead text-muted">{t("errorText")}</p>
          <Button variant="dark" className="mt-10 w-fit" onClick={() => again()}>
            {t("retry")}
          </Button>
        </>
      )}
    </section>
  );
}
