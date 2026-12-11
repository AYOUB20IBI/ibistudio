import type { Metadata } from "next";
import { LogoMark } from "@/components/brand/logo";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Connexion" };

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-ink p-12 text-paper lg:flex">
        <div className="flex items-center gap-3">
          <LogoMark className="size-10" />
          <span className="font-display text-2xl font-bold tracking-[-0.04em]">
            ibistudio<span className="text-red">.</span>
          </span>
        </div>
        <p className="font-display text-5xl font-semibold leading-tight tracking-[-0.04em]">
          Créativité.
          <br />
          Technologie.
          <br />
          <span className="text-red">Impact.</span>
        </p>
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-paper/50">Espace d’administration sécurisé</p>
      </section>
      <section className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <LogoMark className="mb-8 size-12 lg:hidden" />
          <h1 className="font-display text-3xl font-semibold tracking-[-0.03em]">Connexion</h1>
          <p className="mt-2 text-sm text-muted">Accès réservé à l’administrateur du studio.</p>
          <LoginForm />
        </div>
      </section>
    </main>
  );
}
