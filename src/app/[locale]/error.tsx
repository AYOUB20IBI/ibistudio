"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export default function ErrorBoundary({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("common");
  useEffect(() => {
    console.error(error.digest ?? "client-error");
  }, [error]);
  return (
    <section className="container-site min-h-[70vh] pb-20 pt-[calc(var(--header-h)+5rem)]">
      <p className="eyebrow mb-6 !text-red">Error</p>
      <h1 className="text-h2">{t("errorTitle")}</h1>
      <p className="mt-6 max-w-lg text-lead text-muted">{t("errorText")}</p>
      <Button variant="dark" className="mt-10" onClick={reset}>
        {t("retry")}
      </Button>
    </section>
  );
}
