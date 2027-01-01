import type { Metadata } from "next";
import { loadSettingsForEdit } from "@/server/actions/admin/settings";
import { AdsForm } from "@/components/admin/forms/pricing-form";

export const metadata: Metadata = { title: "Google Ads et mesure" };

export default async function SeoAdsPage() {
  return <AdsForm defaults={await loadSettingsForEdit()} />;
}
