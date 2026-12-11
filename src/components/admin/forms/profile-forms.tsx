"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { passwordChangeSchema, profileSchema } from "@/lib/validation/admin";
import { changePassword, updateProfile } from "@/server/actions/admin/auth";
import { AButton, Panel } from "../ui";
import { formKit } from "../form-kit";

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const form = useForm<z.input<typeof profileSchema>>({ resolver: zodResolver(profileSchema), defaultValues: { name } });
  const k = formKit(form);
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Panel title="Informations">
      <form
        noValidate
        className="grid gap-5"
        onSubmit={form.handleSubmit((v) =>
          start(async () => {
            const res = await updateProfile(v);
            if (res.ok) {
              toast.success(res.message ?? "Profil mis à jour.");
              router.refresh();
            } else toast.error(res.error);
          }),
        )}
      >
        {k.text("name", "Nom affiché", { autoComplete: "name" })}
        <p className="text-sm text-muted">E-mail de connexion : {email}</p>
        <AButton type="submit" tone="dark" loading={pending} className="justify-self-start">Enregistrer</AButton>
      </form>
    </Panel>
  );
}

export function PasswordForm() {
  const form = useForm<z.input<typeof passwordChangeSchema>>({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });
  const k = formKit(form);
  const [pending, start] = useTransition();
  return (
    <Panel title="Mot de passe" description="12 caractères minimum. Utilisez un gestionnaire de mots de passe.">
      <form
        noValidate
        className="grid gap-5"
        onSubmit={form.handleSubmit((v) =>
          start(async () => {
            const res = await changePassword(v);
            if (res.ok) {
              toast.success(res.message ?? "Mot de passe modifié.");
              form.reset();
            } else {
              toast.error(res.error);
              for (const [key, m] of Object.entries(res.fieldErrors ?? {})) form.setError(key as keyof typeof v, { message: m });
            }
          }),
        )}
      >
        {k.text("currentPassword", "Mot de passe actuel", { type: "password", autoComplete: "current-password" })}
        {k.text("newPassword", "Nouveau mot de passe", { type: "password", autoComplete: "new-password" })}
        {k.text("confirmPassword", "Confirmation", { type: "password", autoComplete: "new-password" })}
        <AButton type="submit" tone="dark" loading={pending} className="justify-self-start">Modifier le mot de passe</AButton>
      </form>
    </Panel>
  );
}
