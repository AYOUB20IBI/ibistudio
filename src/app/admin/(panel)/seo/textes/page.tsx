import type { Metadata } from "next";
import { loadSettingsForEdit } from "@/server/actions/admin/settings";
import { SeoForm } from "@/components/admin/forms/seo-form";
import frMessages from "../../../../../../messages/fr.json";
import enMessages from "../../../../../../messages/en.json";

export const metadata: Metadata = { title: "Titres et textes SEO" };

export default async function SeoTextsPage() {
  return <SeoForm defaults={await loadSettingsForEdit()} builtIn={{ fr: frMessages.meta, en: enMessages.meta }} />;
}
