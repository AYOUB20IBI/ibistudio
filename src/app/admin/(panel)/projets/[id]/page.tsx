import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCatalogOptions, getProjectForEdit, listTechnologies } from "@/server/data/admin/queries";
import { resolveEditId } from "@/server/data/admin/list";
import { deleteProject } from "@/server/actions/admin/projects";
import { PageHeader } from "@/components/admin/page-header";
import { ConfirmAction } from "@/components/admin/ui";
import { ProjectForm } from "@/components/admin/forms/project-form";

export const metadata: Metadata = { title: "Projet" };

const emptyTr = { title: "", slug: "", excerpt: "", description: "", coverAlt: "", seoTitle: "", seoDescription: "" };

export default async function ProjectEditPage({ params }: { params: Promise<{ id: string }> }) {
  const id = await resolveEditId(params);
  if (id === false) notFound();
  const [project, options, techs] = await Promise.all([id ? getProjectForEdit(id) : null, getCatalogOptions(), listTechnologies()]);
  if (id && !project) notFound();

  const tr = (l: "fr" | "en") => {
    const t = project?.translations.find((x) => x.locale === l);
    return t
      ? { title: t.title, slug: t.slug, excerpt: t.excerpt ?? "", description: t.description ?? "", coverAlt: t.coverAlt ?? "", seoTitle: t.seoTitle ?? "", seoDescription: t.seoDescription ?? "" }
      : emptyTr;
  };
  const frTitle = project?.translations.find((x) => x.locale === "fr");

  return (
    <>
      <PageHeader
        title={project ? (frTitle?.title ?? "Projet") : "Nouveau projet"}
        back={{ href: "/admin/projets", label: "Projets" }}
        actions={project && <ConfirmAction action={deleteProject.bind(null, project.id)} redirectTo="/admin/projets" description="Supprimer ce projet, ses traductions et sa galerie ? Les fichiers restent dans la médiathèque." />}
      />
      <ProjectForm
        id={id}
        categories={options.categories}
        services={options.services}
        technologies={techs.map((t) => t.name)}
        publicHref={frTitle ? `/realisations/${frTitle.slug}` : undefined}
        defaults={{
          translations: { fr: tr("fr"), en: tr("en") },
          categoryId: project?.categoryId ?? null,
          serviceId: project?.serviceId ?? null,
          coverImage: project?.coverImage ?? "",
          videoUrl: project?.videoUrl ?? "",
          clientName: project?.clientName ?? "",
          completedAt: project?.completedAt ?? "",
          websiteUrl: project?.websiteUrl ?? "",
          githubUrl: project?.githubUrl ?? "",
          featured: project?.featured ?? false,
          status: project?.status ?? "draft",
          sortOrder: project?.sortOrder ?? 0,
          technologies: project?.technologies.map((t) => t.technology.name) ?? [],
          gallery: project?.images.map((i) => ({ url: i.url, mediaId: i.mediaId, altFr: i.altFr ?? "", altEn: i.altEn ?? "" })) ?? [],
        }}
      />
    </>
  );
}
