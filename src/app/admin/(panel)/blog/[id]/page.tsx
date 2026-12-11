import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPostForEdit } from "@/server/data/admin/queries";
import { resolveEditId } from "@/server/data/admin/list";
import { deletePost } from "@/server/actions/admin/content";
import { PageHeader } from "@/components/admin/page-header";
import { ConfirmAction } from "@/components/admin/ui";
import { PostForm } from "@/components/admin/forms/post-form";

export const metadata: Metadata = { title: "Article" };

export default async function PostEditPage({ params }: { params: Promise<{ id: string }> }) {
  const id = await resolveEditId(params);
  if (id === false) notFound();
  const post = id ? await getPostForEdit(id) : null;
  if (id && !post) notFound();
  const tr = (l: "fr" | "en") => {
    const t = post?.translations.find((x) => x.locale === l);
    return {
      title: t?.title ?? "",
      slug: t?.slug ?? "",
      excerpt: t?.excerpt ?? "",
      content: t?.content ?? "",
      coverAlt: t?.coverAlt ?? "",
      seoTitle: t?.seoTitle ?? "",
      seoDescription: t?.seoDescription ?? "",
    };
  };
  return (
    <>
      <PageHeader
        title={post ? tr("fr").title || "Article" : "Nouvel article"}
        back={{ href: "/admin/blog", label: "Blog" }}
        actions={post && <ConfirmAction action={deletePost.bind(null, post.id)} redirectTo="/admin/blog" />}
      />
      <PostForm
        id={id}
        defaults={{
          coverImage: post?.coverImage ?? "",
          status: post?.status ?? "draft",
          publishedAt: post?.publishedAt ? post.publishedAt.toISOString().slice(0, 10) : "",
          translations: { fr: tr("fr"), en: tr("en") },
        }}
      />
    </>
  );
}
