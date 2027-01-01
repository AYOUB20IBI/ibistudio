"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/admin/seo", label: "Score" },
  { href: "/admin/seo/textes", label: "Titres et textes" },
  { href: "/admin/seo/google", label: "Google Business" },
  { href: "/admin/seo/schemas", label: "Schémas et IA" },
  { href: "/admin/seo/publicite", label: "Google Ads" },
  { href: "/admin/seo/images", label: "Images (alt)" },
];

export function SeoTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Rubriques SEO" className="mb-6 overflow-x-auto border-b border-line">
      <ul className="flex min-w-max">
        {TABS.map((t) => (
          <li key={t.href}>
            <Link
              href={t.href}
              aria-current={pathname === t.href ? "page" : undefined}
              className={cn(
                "-mb-px inline-flex min-h-11 items-center border-b-2 px-4 text-sm",
                pathname === t.href ? "border-red font-semibold text-ink" : "border-transparent text-muted hover:text-ink",
              )}
            >
              {t.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
