import type { ReactNode } from "react";
import { PageHeader } from "@/components/admin/page-header";
import { SeoTabs } from "@/components/admin/seo/tabs";

export default function SeoLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PageHeader title="SEO" description="Tout ce qui aide Google et les assistants IA à trouver et à comprendre le site." />
      <SeoTabs />
      {children}
    </>
  );
}
