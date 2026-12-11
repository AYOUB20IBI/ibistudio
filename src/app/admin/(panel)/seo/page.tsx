import type { Metadata } from "next";
import { loadSettingsForEdit } from "@/server/actions/admin/settings";
import { PageHeader } from "@/components/admin/page-header";
import { SeoForm } from "@/components/admin/forms/settings-form";

export const metadata: Metadata = { title: "SEO" };

export default async function SeoPage() {
  const settings = await loadSettingsForEdit();
  return (
    <>
      <PageHeader
        title="SEO"
        description="Valeurs par défaut. Chaque projet, service et article possède aussi ses propres champs SEO en français et en anglais. Le sitemap et le fichier robots sont générés automatiquement."
      />
      <SeoForm defaults={settings} />
    </>
  );
}
