import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getFaqForEdit } from "@/server/data/admin/queries";
import { resolveEditId } from "@/server/data/admin/list";
import { deleteFaq } from "@/server/actions/admin/content";
import { PageHeader } from "@/components/admin/page-header";
import { ConfirmAction } from "@/components/admin/ui";
import { FaqForm } from "@/components/admin/forms/faq-form";

export const metadata: Metadata = { title: "FAQ" };

export default async function FaqEditPage({ params }: { params: Promise<{ id: string }> }) {
  const id = await resolveEditId(params);
  if (id === false) notFound();
  const item = id ? await getFaqForEdit(id) : null;
  if (id && !item) notFound();
  const tr = (l: "fr" | "en") => {
    const t = item?.translations.find((x) => x.locale === l);
    return { question: t?.question ?? "", answer: t?.answer ?? "" };
  };
  return (
    <>
      <PageHeader
        title={item ? tr("fr").question || "Question" : "Nouvelle question"}
        back={{ href: "/admin/faq", label: "FAQ" }}
        actions={item && <ConfirmAction action={deleteFaq.bind(null, item.id)} redirectTo="/admin/faq" />}
      />
      <FaqForm id={id} defaults={{ status: item?.status ?? "draft", sortOrder: item?.sortOrder ?? 0, translations: { fr: tr("fr"), en: tr("en") } }} />
    </>
  );
}
