"use server";

import { randomBytes } from "node:crypto";
import { and, eq, gt, inArray } from "drizzle-orm";
import type { z } from "zod";
import { getDb, transaction } from "@/db";
import { clients, contactMessages, quoteServices, quotes, serviceTranslations, services } from "@/db/schema";
import { contactSchema, quoteSchema, type FormResult } from "@/lib/validation/public-forms";
import { hashValue, rateLimit } from "@/lib/security/rate-limit";
import { notifyContact, notifyQuote } from "@/server/notifications";

const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;

function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

function newReference(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(6);
  const code = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
  const d = new Date();
  return `IBS-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}-${code}`;
}

/* ───────────────────────── Quote request ───────────────────────── */

export async function submitQuote(input: unknown): Promise<FormResult<{ reference: string; emailSent: boolean }>> {
  try {
    if (input && typeof input === "object" && "website" in input && (input as { website?: unknown }).website) {
      return { ok: false, error: "spam" };
    }
    const parsed = quoteSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: "validation", fieldErrors: fieldErrors(parsed.error) };
    const data = parsed.data;

    if (!(await rateLimit("quote"))) return { ok: false, error: "rateLimited" };

    const db = getDb();
    const fingerprint = hashValue(
      [data.email, data.projectName.toLowerCase(), data.description.slice(0, 500).toLowerCase()].join("|"),
    );

    // Idempotency: an identical submission within the window returns the same reference.
    const [existing] = await db
      .select({ reference: quotes.reference })
      .from(quotes)
      .where(and(eq(quotes.fingerprint, fingerprint), gt(quotes.createdAt, new Date(Date.now() - DUPLICATE_WINDOW_MS))))
      .limit(1);
    if (existing) return { ok: true, data: { reference: existing.reference, emailSent: false } };

    const selected = await db
      .select({ id: services.id, title: serviceTranslations.title })
      .from(services)
      .innerJoin(
        serviceTranslations,
        and(eq(serviceTranslations.serviceId, services.id), eq(serviceTranslations.locale, data.locale)),
      )
      .where(and(inArray(services.id, data.serviceIds), eq(services.status, "published")));
    if (selected.length === 0) {
      return { ok: false, error: "validation", fieldErrors: { serviceIds: "services" } };
    }

    let reference = newReference();
    const created = await transaction(async (tx) => {
      const [client] = await tx.select({ id: clients.id }).from(clients).where(eq(clients.email, data.email)).limit(1);
      const clientId =
        client?.id ??
        (
          await tx
            .insert(clients)
            .values({
              name: data.fullName,
              company: data.company ?? null,
              email: data.email,
              phone: data.phone ?? null,
              country: data.country,
            })
            .returning({ id: clients.id })
        )[0].id;

      const [taken] = await tx.select({ id: quotes.id }).from(quotes).where(eq(quotes.reference, reference)).limit(1);
      if (taken) reference = newReference();

      const [quote] = await tx
        .insert(quotes)
        .values({
          reference,
          locale: data.locale,
          projectName: data.projectName,
          description: data.description,
          existingUrl: data.existingUrl ?? null,
          desiredFeatures: data.desiredFeatures ?? null,
          budget: data.budget,
          currency: data.currency,
          timeline: data.timeline,
          fullName: data.fullName,
          company: data.company ?? null,
          email: data.email,
          phone: data.phone ?? null,
          country: data.country,
          preferredContact: data.preferredContact,
          consentAt: new Date(),
          fingerprint,
          clientId,
        })
        .returning({ id: quotes.id });

      await tx.insert(quoteServices).values(
        selected.map((s) => ({ quoteId: quote.id, serviceId: s.id, serviceTitle: s.title })),
      );
      return quote;
    });

    // The request is saved: email failures are logged, never surfaced as errors.
    const emailSent = await notifyQuote(created.id).catch((e) => {
      console.error("[quote] notification failed", e instanceof Error ? e.message : e);
      return false;
    });

    return { ok: true, data: { reference, emailSent } };
  } catch (error) {
    console.error("[quote] submission failed", error instanceof Error ? error.message : error);
    return { ok: false, error: "server" };
  }
}

/* ───────────────────────── Contact message ───────────────────────── */

export async function submitContact(input: unknown): Promise<FormResult<null>> {
  try {
    if (input && typeof input === "object" && "website" in input && (input as { website?: unknown }).website) {
      return { ok: false, error: "spam" };
    }
    const parsed = contactSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: "validation", fieldErrors: fieldErrors(parsed.error) };
    const data = parsed.data;

    if (!(await rateLimit("contact"))) return { ok: false, error: "rateLimited" };

    const db = getDb();
    const fingerprint = hashValue([data.email, data.subject.toLowerCase(), data.message.slice(0, 500).toLowerCase()].join("|"));
    const [dup] = await db
      .select({ id: contactMessages.id })
      .from(contactMessages)
      .where(
        and(
          eq(contactMessages.fingerprint, fingerprint),
          gt(contactMessages.createdAt, new Date(Date.now() - DUPLICATE_WINDOW_MS)),
        ),
      )
      .limit(1);
    if (dup) return { ok: true, data: null };

    const [message] = await db
      .insert(contactMessages)
      .values({
        fullName: data.fullName,
        email: data.email,
        subject: data.subject,
        message: data.message,
        locale: data.locale,
        consentAt: new Date(),
        fingerprint,
      })
      .returning({ id: contactMessages.id });

    await notifyContact(message.id).catch((e) =>
      console.error("[contact] notification failed", e instanceof Error ? e.message : e),
    );
    return { ok: true, data: null };
  } catch (error) {
    console.error("[contact] submission failed", error instanceof Error ? error.message : error);
    return { ok: false, error: "server" };
  }
}
