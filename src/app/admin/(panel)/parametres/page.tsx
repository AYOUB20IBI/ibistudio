import type { Metadata } from "next";
import { loadSettingsForEdit } from "@/server/actions/admin/settings";
import { PageHeader } from "@/components/admin/page-header";
import { SettingsForm } from "@/components/admin/forms/settings-form";

export const metadata: Metadata = { title: "Paramètres" };

export default async function SettingsPage() {
  const settings = await loadSettingsForEdit();
  return (
    <>
      <PageHeader title="Paramètres" description="Informations du studio affichées sur le site. Les modifications sont visibles immédiatement." />
      <SettingsForm defaults={settings} />
    </>
  );
}
