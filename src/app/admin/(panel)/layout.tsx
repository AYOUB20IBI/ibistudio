import { Suspense } from "react";
import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import { contactMessages, quotes } from "@/db/schema";
import { requireAdminPage } from "@/server/auth/guard";
import { Sidebar } from "@/components/admin/sidebar";
import { AdminSkeleton } from "@/components/admin/page-header";

export const instant = false;

async function Shell({ children }: { children: React.ReactNode }) {
  const user = await requireAdminPage();
  const db = getDb();
  const [[q], [m]] = await Promise.all([
    db.select({ n: sql<number>`count(*) filter (where ${quotes.status} = 'new')::int` }).from(quotes),
    db.select({ n: sql<number>`count(*) filter (where ${contactMessages.status} = 'unread')::int` }).from(contactMessages),
  ]);
  return (
    <>
      <Sidebar user={user} badges={{ quotes: q.n, messages: m.n }} />
      <div className="lg:pl-64">
        <main className="mx-auto max-w-[96rem] px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </>
  );
}

/** Every admin page is gated server-side here AND inside each data loader/action. */
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}
