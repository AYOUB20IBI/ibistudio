"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { clients, contactMessages, quoteNotes, quotes } from "@/db/schema";
import { requireAdmin } from "@/server/auth/guard";
import { logActivity } from "@/server/activity";
import { clientSchema, quoteStatusSchema } from "@/lib/validation/admin";
import { failure, zodFieldErrors, type ActionResult } from "./result";

const idSchema = z.uuid();

/* ───────────── Quotes ───────────── */

export async function updateQuoteStatus(id: string, status: string): Promise<ActionResult> {
  try {
    const user = await requireAdmin();
    const s = quoteStatusSchema.safeParse(status);
    if (!s.success || !idSchema.safeParse(id).success) return { ok: false, error: "Statut invalide." };
    const [prev] = await getDb().select({ status: quotes.status }).from(quotes).where(eq(quotes.id, id)).limit(1);
    if (!prev) return { ok: false, error: "Demande introuvable." };
    await getDb().update(quotes).set({ status: s.data }).where(eq(quotes.id, id));
    await logActivity({ userId: user.id, action: "quote.status", resourceType: "quote", resourceId: id, metadata: { from: prev.status, to: s.data } });
    return { ok: true, message: "Statut mis à jour." };
  } catch (e) {
    return failure(e);
  }
}

export async function addQuoteNote(id: string, content: string): Promise<ActionResult> {
  try {
    const user = await requireAdmin();
    const text = z.string().trim().min(1).max(5000).safeParse(content);
    if (!text.success || !idSchema.safeParse(id).success) return { ok: false, error: "Note vide ou trop longue." };
    await getDb().insert(quoteNotes).values({ quoteId: id, authorId: user.id, content: text.data });
    await logActivity({ userId: user.id, action: "quote.note", resourceType: "quote", resourceId: id });
    return { ok: true, message: "Note ajoutée." };
  } catch (e) {
    return failure(e);
  }
}

export async function deleteQuote(id: string): Promise<ActionResult> {
  try {
    const user = await requireAdmin();
    await getDb().delete(quotes).where(eq(quotes.id, id));
    await logActivity({ userId: user.id, action: "quote.delete", resourceType: "quote", resourceId: id });
    return { ok: true, message: "Demande supprimée." };
  } catch (e) {
    return failure(e);
  }
}

/* ───────────── Messages ───────────── */

export async function setMessageStatus(id: string, status: "unread" | "read" | "archived"): Promise<ActionResult> {
  try {
    const user = await requireAdmin();
    if (!["unread", "read", "archived"].includes(status)) return { ok: false, error: "Statut invalide." };
    await getDb()
      .update(contactMessages)
      .set({ status, readAt: status === "unread" ? null : new Date() })
      .where(eq(contactMessages.id, id));
    await logActivity({ userId: user.id, action: "message.status", resourceType: "message", resourceId: id, metadata: { status } });
    return { ok: true, message: "Message mis à jour." };
  } catch (e) {
    return failure(e);
  }
}

export async function deleteMessage(id: string): Promise<ActionResult> {
  try {
    const user = await requireAdmin();
    await getDb().delete(contactMessages).where(eq(contactMessages.id, id));
    await logActivity({ userId: user.id, action: "message.delete", resourceType: "message", resourceId: id });
    return { ok: true, message: "Message supprimé." };
  } catch (e) {
    return failure(e);
  }
}

/* ───────────── Clients ───────────── */

export async function saveClient(id: string | null, values: unknown): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await requireAdmin();
    const parsed = clientSchema.safeParse(values);
    if (!parsed.success) return { ok: false, error: "Vérifiez le formulaire.", fieldErrors: zodFieldErrors(parsed.error) };
    const v = parsed.data;
    const data = {
      name: v.name,
      company: v.company || null,
      email: v.email ? v.email.toLowerCase() : null,
      phone: v.phone || null,
      country: v.country || null,
      website: v.website || null,
      notes: v.notes || null,
    };
    const db = getDb();
    const [row] = id
      ? await db.update(clients).set(data).where(eq(clients.id, id)).returning({ id: clients.id })
      : await db.insert(clients).values(data).returning({ id: clients.id });
    if (!row) return { ok: false, error: "Client introuvable." };
    await logActivity({ userId: user.id, action: id ? "client.update" : "client.create", resourceType: "client", resourceId: row.id });
    return { ok: true, data: { id: row.id }, message: "Client enregistré." };
  } catch (e) {
    return failure(e);
  }
}

export async function deleteClient(id: string): Promise<ActionResult> {
  try {
    const user = await requireAdmin();
    await getDb().delete(clients).where(eq(clients.id, id));
    await logActivity({ userId: user.id, action: "client.delete", resourceType: "client", resourceId: id });
    return { ok: true, message: "Client supprimé." };
  } catch (e) {
    return failure(e);
  }
}
