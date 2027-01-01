import type { Metadata } from "next";
import { loadSettingsForEdit } from "@/server/actions/admin/settings";
import { BusinessForm } from "@/components/admin/forms/seo-form";

export const metadata: Metadata = { title: "Google Business" };

export default async function SeoGooglePage() {
  return <BusinessForm defaults={await loadSettingsForEdit()} />;
}
