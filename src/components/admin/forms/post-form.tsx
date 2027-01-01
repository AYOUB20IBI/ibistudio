"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { SITE_NAME } from "@/config/site";
import { titleSuffix } from "@/lib/seo-rules";
import { postSchema } from "@/lib/validation/admin";
import { savePost } from "@/server/actions/admin/content";
import { SearchPreview } from "../seo/search-preview";
import { LocaleTabs, Panel } from "../ui";
import { FormActions, formKit, localeErrors, SlugFromTitle, STATUS_OPTIONS, useSave } from "../form-kit";

type In = z.input<typeof postSchema>;

export function PostForm({ id, defaults }: { id: string | null; defaults: In }) {
  const form = useForm<In, unknown, z.output<typeof postSchema>>({ resolver: zodResolver(postSchema), defaultValues: defaults });
  const k = formKit(form);
  const { onSubmit, pending } = useSave(form, { id, base: "/admin/blog", save: savePost });
  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="grid gap-6 xl:grid-cols-[1fr_20rem]">
        <Panel title="Article">
          <LocaleTabs errors={localeErrors(form.formState.errors)}>
            {(l) => (
              <div className="grid gap-5">
                {k.text(`translations.${l}.title`, "Titre")}
                <div className="flex flex-col gap-1.5">
                  {k.text(`translations.${l}.slug`, "Slug (URL)", { mono: true })}
                  <SlugFromTitle form={form} from={`translations.${l}.title`} to={`translations.${l}.slug`} />
                </div>
                {k.text(`translations.${l}.excerpt`, "Chapô", { textarea: true, rows: 3 })}
                {k.text(`translations.${l}.content`, "Contenu", {
                  textarea: true,
                  rows: 20,
                  mono: true,
                  hint: "Markdown simple : ## titres, ### sous-titres, listes -, **gras**, *italique*, liens [texte](https://…), > citations. Le HTML n’est pas interprété.",
                })}
                {k.text(`translations.${l}.coverAlt`, "Texte alternatif de l’image")}
                <div className="grid gap-5 md:grid-cols-2">
                  {k.text(`translations.${l}.seoTitle`, "Titre SEO")}
                  {k.text(`translations.${l}.seoDescription`, "Description SEO")}
                </div>
                <SearchPreview control={form.control} title={[`translations.${l}.seoTitle`, `translations.${l}.title`]} description={[`translations.${l}.seoDescription`, `translations.${l}.excerpt`]} suffix={titleSuffix(SITE_NAME)} path="/blog/…" />
              </div>
            )}
          </LocaleTabs>
        </Panel>
        <aside className="space-y-6">
          <Panel title="Publication">
            <div className="grid gap-4">
              {k.select("status", "Statut", STATUS_OPTIONS)}
              {k.text("publishedAt", "Date de publication", { type: "date", hint: "Vide = date du jour à la publication." })}
            </div>
          </Panel>
          <Panel title="Image de couverture">{k.image("coverImage", "Couverture")}</Panel>
        </aside>
      </div>
      <FormActions pending={pending}>
        <Link href="/admin/blog" className="mr-auto text-sm text-muted hover:text-ink">Retour à la liste</Link>
      </FormActions>
    </form>
  );
}
