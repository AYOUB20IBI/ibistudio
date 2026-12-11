import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategoryForEdit } from "@/server/data/admin/queries";
import { resolveEditId } from "@/server/data/admin/list";
import { deleteCategory } from "@/server/actions/admin/catalog";
import { PageHeader } from "@/components/admin/page-header";
import { ConfirmAction } from "@/components/admin/ui";
import { CategoryForm } from "@/components/admin/forms/category-form";

export const metadata: Metadata = { title: "Catégorie" };

export default async function CategoryEditPage({ params }: { params: Promise<{ id: string }> }) {
  const id = await resolveEditId(params);
  if (id === false) notFound();
  const cat = id ? await getCategoryForEdit(id) : null;
  if (id && !cat) notFound();
  const tr = (l: "fr" | "en") => {
    const t = cat?.translations.find((x) => x.locale === l);
    return { name: t?.name ?? "", slug: t?.slug ?? "" };
  };
  return (
    <>
      <PageHeader
        title={cat ? tr("fr").name || cat.key : "Nouvelle catégorie"}
        back={{ href: "/admin/categories", label: "Catégories" }}
        actions={cat && <ConfirmAction action={deleteCategory.bind(null, cat.id)} redirectTo="/admin/categories" />}
      />
      <CategoryForm id={id} defaults={{ key: cat?.key ?? "", sortOrder: cat?.sortOrder ?? 0, translations: { fr: tr("fr"), en: tr("en") } }} />
    </>
  );
}
