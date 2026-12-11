import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCatalogOptions, getTestimonialForEdit } from "@/server/data/admin/queries";
import { resolveEditId } from "@/server/data/admin/list";
import { deleteTestimonial } from "@/server/actions/admin/content";
import { PageHeader } from "@/components/admin/page-header";
import { ConfirmAction } from "@/components/admin/ui";
import { TestimonialForm } from "@/components/admin/forms/testimonial-form";

export const metadata: Metadata = { title: "Témoignage" };

export default async function TestimonialEditPage({ params }: { params: Promise<{ id: string }> }) {
  const id = await resolveEditId(params);
  if (id === false) notFound();
  const [item, options] = await Promise.all([id ? getTestimonialForEdit(id) : null, getCatalogOptions()]);
  if (id && !item) notFound();
  const tr = (l: "fr" | "en") => {
    const t = item?.translations.find((x) => x.locale === l);
    return { authorRole: t?.authorRole ?? "", content: t?.content ?? "" };
  };
  return (
    <>
      <PageHeader
        title={item ? item.authorName : "Nouveau témoignage"}
        back={{ href: "/admin/temoignages", label: "Témoignages" }}
        actions={item && <ConfirmAction action={deleteTestimonial.bind(null, item.id)} redirectTo="/admin/temoignages" />}
      />
      <TestimonialForm
        id={id}
        projects={options.projects}
        defaults={{
          authorName: item?.authorName ?? "",
          company: item?.company ?? "",
          avatarUrl: item?.avatarUrl ?? "",
          projectId: item?.projectId ?? null,
          status: item?.status ?? "draft",
          sortOrder: item?.sortOrder ?? 0,
          translations: { fr: tr("fr"), en: tr("en") },
        }}
      />
    </>
  );
}
