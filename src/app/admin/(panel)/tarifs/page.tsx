import type { Metadata } from "next";
import { loadSettingsForEdit } from "@/server/actions/admin/settings";
import { PageHeader } from "@/components/admin/page-header";
import { PricingForm } from "@/components/admin/forms/pricing-form";

export const metadata: Metadata = { title: "Tarifs" };

export default async function AdminPricingPage() {
  const settings = await loadSettingsForEdit();
  return (
    <>
      <PageHeader title="Tarifs" description="Prix de départ affichés sur l’accueil, la page Tarifs, la page France et les pages de services." />
      <PricingForm defaults={settings} />
    </>
  );
}
