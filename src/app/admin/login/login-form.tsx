"use client";

import { useActionState } from "react";
import { loginAction } from "@/server/actions/admin/auth";
import { AButton, AField, AInput } from "@/components/admin/ui";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, undefined);
  return (
    <form action={action} className="mt-8 space-y-5" noValidate>
      <AField label="E-mail" htmlFor="email">
        <AInput id="email" name="email" type="email" autoComplete="username" required />
      </AField>
      <AField label="Mot de passe" htmlFor="password">
        <AInput id="password" name="password" type="password" autoComplete="current-password" required />
      </AField>
      {state?.error && (
        <p role="alert" className="border border-red/30 bg-red/5 px-3 py-2 text-sm text-red">
          {state.error}
        </p>
      )}
      <AButton type="submit" tone="primary" className="w-full" loading={pending}>
        Se connecter
      </AButton>
    </form>
  );
}
