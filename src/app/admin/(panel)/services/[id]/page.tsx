import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getServiceForEdit } from "@/server/data/admin/queries";
import { resolveEditId } from "@/server/data/admin/list";
import { deleteService } from "@/server/actions/admin/catalog";
import { PageHeader } from "@/components/admin/page-header";
import { ConfirmAction } from "@/components/admin/ui";
import { ServiceForm } from "@/components/admin/forms/service-form";

export const metadata: Metadata = { title: "Service" };

export default async function ServiceEditPage({ params }: { params: Promise<{ id: string }> }) {
  const id = await resolveEditId(params);
  if (id === false) notFound();
  const svc = id ? await getServiceForEdit(id) : null;
  if (id && !svc) notFound();
  const tr = (l: "fr" | "en") => {
    const t = svc?.translations.find((x) => x.locale === l);
    return {
      title: t?.title ?? "",
      slug: t?.slug ?? "",
      shortDescription: t?.shortDescription ?? "",
      description: t?.description ?? "",
      features: (t?.features ?? []).join("\n"),
      seoTitle: t?.seoTitle ?? "",
      seoDescription: t?.seoDescription ?? "",
    };
  };
  return (
    <>
      <PageHeader
        title={svc ? tr("fr").title || svc.key : "Nouveau service"}
        back={{ href: "/admin/services", label: "Services" }}
        actions={svc && <ConfirmAction action={deleteService.bind(null, svc.id)} redirectTo="/admin/services" description="Supprimer ce service ? Les projets liés seront conservés sans service associé." />}
      />
      <ServiceForm
        id={id}
        defaults={{ key: svc?.key ?? "", icon: svc?.icon ?? "globe", status: svc?.status ?? "draft", sortOrder: svc?.sortOrder ?? 0, translations: { fr: tr("fr"), en: tr("en") } }}
      />
    </>
  );
}
