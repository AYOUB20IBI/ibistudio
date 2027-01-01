"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BadgeEuro,
  BookOpen,
  Briefcase,
  FileQuestion,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Search,
  Settings,
  Tags,
  User,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { logoutAction } from "@/server/actions/admin/auth";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard, exact: true },
  { href: "/admin/projets", label: "Projets", icon: FolderKanban },
  { href: "/admin/categories", label: "Catégories", icon: Tags },
  { href: "/admin/services", label: "Services", icon: Wrench },
  { href: "/admin/tarifs", label: "Tarifs", icon: BadgeEuro },
  { href: "/admin/devis", label: "Demandes de devis", icon: Briefcase, badge: "quotes" as const },
  { href: "/admin/messages", label: "Messages", icon: Mail, badge: "messages" as const },
  { href: "/admin/clients", label: "Clients", icon: Users },
  { href: "/admin/temoignages", label: "Témoignages", icon: MessageSquareQuote },
  { href: "/admin/faq", label: "FAQ", icon: FileQuestion },
  { href: "/admin/blog", label: "Blog", icon: BookOpen },
  { href: "/admin/medias", label: "Médiathèque", icon: ImageIcon },
  { href: "/admin/activite", label: "Journal d’activité", icon: Activity },
  { href: "/admin/parametres", label: "Paramètres", icon: Settings },
  { href: "/admin/seo", label: "SEO", icon: Search },
  { href: "/admin/profil", label: "Mon profil", icon: User },
];

export function Sidebar({ user, badges }: { user: { name: string; email: string }; badges: { quotes: number; messages: number } }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const nav = (
    <nav aria-label="Navigation de l’administration" className="flex-1 overflow-y-auto px-3 py-4">
      <ul className="space-y-0.5">
        {NAV.map((item) => {
          const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const count = item.badge ? badges[item.badge] : 0;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-10 items-center gap-3 px-3 text-sm transition-colors",
                  active ? "bg-ink text-paper" : "text-graphite hover:bg-mist",
                )}
              >
                <item.icon className={cn("size-4", active ? "text-red" : "text-muted")} aria-hidden />
                <span className="flex-1">{item.label}</span>
                {count > 0 && (
                  <span className="min-w-5 bg-red px-1.5 text-center font-mono text-[0.7rem] text-paper">{count}</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );

  const footer = (
    <div className="border-t border-line p-4">
      <p className="truncate text-sm font-medium">{user.name}</p>
      <p className="truncate text-xs text-muted">{user.email}</p>
      <form action={logoutAction} className="mt-3">
        <button type="submit" className="inline-flex min-h-9 items-center gap-2 text-sm text-graphite hover:text-red">
          <LogOut className="size-4" aria-hidden /> Déconnexion
        </button>
      </form>
    </div>
  );

  const brand = (
    <Link href="/admin" className="flex items-center gap-2.5 px-6 py-5">
      <LogoMark className="size-8" />
      <span className="font-display text-lg font-bold tracking-[-0.04em]">
        ibistudio<span className="text-red">.</span>
      </span>
    </Link>
  );

  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-paper px-4 py-2 lg:hidden">
        {brand}
        <button type="button" onClick={() => setOpen(true)} className="inline-flex size-10 items-center justify-center" aria-label="Ouvrir le menu" aria-expanded={open}>
          <Menu className="size-5" />
        </button>
      </div>
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-line bg-paper lg:flex">
        {brand}
        {nav}
        {footer}
      </aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} aria-label="Fermer le menu" />
          <aside className="relative flex h-full w-72 flex-col bg-paper">
            <div className="flex items-center justify-between pr-3">
              {brand}
              <button type="button" onClick={() => setOpen(false)} className="inline-flex size-10 items-center justify-center" aria-label="Fermer le menu">
                <X className="size-5" />
              </button>
            </div>
            {nav}
            {footer}
          </aside>
        </div>
      )}
    </>
  );
}
