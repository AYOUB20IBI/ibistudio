import type { Metadata } from "next";
import { Toaster } from "sonner";
import { fontVariables } from "@/lib/fonts";
import "../globals.css";

export const metadata: Metadata = {
  title: { default: "Administration — IBISTUDIO", template: "%s — Admin IBISTUDIO" },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={fontVariables}>
      <body className="min-h-dvh bg-mist/40 text-[0.95rem]">
        {children}
        <Toaster position="top-right" richColors toastOptions={{ className: "!rounded-none" }} />
      </body>
    </html>
  );
}
