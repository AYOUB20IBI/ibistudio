import type { Metadata } from "next";
import { loadSettingsForEdit } from "@/server/actions/admin/settings";
import { VisibilityForm } from "@/components/admin/forms/seo-form";

export const metadata: Metadata = { title: "Schémas et IA" };

export default async function SeoSchemasPage() {
  return <VisibilityForm defaults={await loadSettingsForEdit()} />;
}
