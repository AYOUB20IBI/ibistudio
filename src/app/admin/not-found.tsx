import Link from "next/link";
import { abtn } from "@/components/admin/button-styles";

export default function AdminNotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-start justify-center gap-4 px-6 lg:pl-72">
      <p className="font-mono text-xs uppercase tracking-widest text-red">404</p>
      <h1 className="font-display text-3xl font-semibold tracking-[-0.03em]">Élément introuvable</h1>
      <p className="text-muted">Cet élément n’existe pas ou a été supprimé.</p>
      <Link href="/admin" className={abtn("dark")}>Retour au tableau de bord</Link>
    </div>
  );
}
