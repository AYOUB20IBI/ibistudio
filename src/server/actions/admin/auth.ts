"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { AuthError } from "next-auth";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { signIn, signOut } from "@/server/auth";
import { requireAdmin } from "@/server/auth/guard";
import { logActivity } from "@/server/activity";
import { passwordChangeSchema, profileSchema } from "@/lib/validation/admin";
import { failure, zodFieldErrors, type ActionResult } from "./result";

export async function loginAction(_: unknown, formData: FormData): Promise<{ error: string } | undefined> {
  try {
    await signIn("credentials", {
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      redirectTo: "/admin",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      const code = (error as AuthError & { code?: string }).code;
      if (code === "rate_limited") return { error: "Trop de tentatives. Réessayez dans quelques minutes." };
      // Generic on purpose: never reveal whether the email exists.
      return { error: "Identifiants invalides." };
    }
    throw error; // NEXT_REDIRECT on success
  }
}

export async function logoutAction() {
  const user = await requireAdmin().catch(() => null);
  if (user) await logActivity({ userId: user.id, action: "logout", resourceType: "auth", resourceId: user.id });
  await signOut({ redirectTo: "/admin/login" });
}

export async function updateProfile(values: unknown): Promise<ActionResult> {
  try {
    const user = await requireAdmin();
    const parsed = profileSchema.safeParse(values);
    if (!parsed.success) return { ok: false, error: "Vérifiez le formulaire.", fieldErrors: zodFieldErrors(parsed.error) };
    await getDb().update(users).set({ name: parsed.data.name }).where(eq(users.id, user.id));
    await logActivity({ userId: user.id, action: "profile.update", resourceType: "user", resourceId: user.id });
    return { ok: true, message: "Profil mis à jour." };
  } catch (e) {
    return failure(e);
  }
}

export async function changePassword(values: unknown): Promise<ActionResult> {
  try {
    const user = await requireAdmin();
    const parsed = passwordChangeSchema.safeParse(values);
    if (!parsed.success) return { ok: false, error: "Vérifiez le formulaire.", fieldErrors: zodFieldErrors(parsed.error) };
    const db = getDb();
    const [row] = await db.select({ hash: users.passwordHash }).from(users).where(eq(users.id, user.id)).limit(1);
    if (!row || !(await bcrypt.compare(parsed.data.currentPassword, row.hash))) {
      return { ok: false, error: "Mot de passe actuel incorrect.", fieldErrors: { currentPassword: "Mot de passe actuel incorrect." } };
    }
    const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
    await db.update(users).set({ passwordHash }).where(eq(users.id, user.id));
    await logActivity({ userId: user.id, action: "password.change", resourceType: "user", resourceId: user.id });
    return { ok: true, message: "Mot de passe modifié." };
  } catch (e) {
    return failure(e);
  }
}
