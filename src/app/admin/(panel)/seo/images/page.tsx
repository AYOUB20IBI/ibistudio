import type { Metadata } from "next";
import { listSeoImages } from "@/server/data/admin/seo";
import { ImageAlts } from "@/components/admin/seo/image-alts";

export const metadata: Metadata = { title: "Textes alternatifs" };

export default async function SeoImagesPage() {
  const images = await listSeoImages();
  return (
    <>
      <p className="mb-5 max-w-3xl text-sm text-muted">
        Le texte alternatif décrit l’image à Google, aux assistants IA et aux personnes qui utilisent un lecteur d’écran. Écrivez ce que l’on voit, en une phrase courte.
      </p>
      <ImageAlts images={images} />
    </>
  );
}
