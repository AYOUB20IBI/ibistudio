import "server-only";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { contactMessages, quotes } from "@/db/schema";
import { escapeHtml, layout, rows, sendEmail } from "@/lib/email";
import { getSiteSettings } from "@/server/data/public/settings";
import { siteUrl } from "@/config/site";
import { budgetLabel } from "@/lib/budget";

const TIMELINE_LABEL: Record<string, string> = {
  asap: "Dès que possible",
  one_month: "Sous un mois",
  three_months: "Sous trois mois",
  flexible: "Flexible",
};

async function adminRecipient(): Promise<string | null> {
  const settings = await getSiteSettings();
  return process.env.CONTACT_EMAIL || settings.email || null;
}

/** Sends the admin notification + client confirmation. Returns true if the client email was sent. */
export async function notifyQuote(quoteId: string): Promise<boolean> {
  const db = getDb();
  const quote = await db.query.quotes.findFirst({ where: eq(quotes.id, quoteId), with: { services: true } });
  if (!quote) return false;
  const serviceList = quote.services.map((s) => s.serviceTitle).join(", ");
  const budget = budgetLabel(quote.budget, quote.currency, "fr");

  const admin = await adminRecipient();
  if (admin) {
    const ok = await sendEmail({
      to: admin,
      replyTo: quote.email,
      subject: `Nouvelle demande de devis ${quote.reference} — ${quote.projectName}`,
      html: layout(
        `Nouvelle demande de devis <span style="color:#F50008">${escapeHtml(quote.reference)}</span>`,
        rows([
          ["Services", serviceList],
          ["Projet", quote.projectName],
          ["Description", quote.description],
          ["Site existant", quote.existingUrl],
          ["Fonctionnalités", quote.desiredFeatures],
          ["Budget", budget],
          ["Délai", TIMELINE_LABEL[quote.timeline]],
          ["Nom", quote.fullName],
          ["Entreprise", quote.company],
          ["E-mail", quote.email],
          ["Téléphone", quote.phone],
          ["Pays", quote.country],
          ["Contact préféré", quote.preferredContact],
          ["Langue", quote.locale.toUpperCase()],
        ]) +
          `<p style="margin-top:24px"><a href="${escapeHtml(siteUrl())}/admin/devis/${quote.id}" style="background:#080808;color:#fff;padding:12px 18px;text-decoration:none;display:inline-block">Ouvrir dans le tableau de bord</a></p>`,
      ),
      text: `Nouvelle demande ${quote.reference}\nProjet : ${quote.projectName}\nServices : ${serviceList}\nBudget : ${budget}\nContact : ${quote.fullName} <${quote.email}>`,
    });
    if (ok) await db.update(quotes).set({ adminNotifiedAt: new Date() }).where(eq(quotes.id, quote.id));
  }

  const en = quote.locale === "en";
  const sent = await sendEmail({
    to: quote.email,
    replyTo: admin ?? undefined,
    subject: en
      ? `We received your request — ${quote.reference}`
      : `Nous avons bien reçu votre demande — ${quote.reference}`,
    html: layout(
      en ? "Thank you for your request." : "Merci pour votre demande.",
      `<p style="font-size:15px;line-height:1.6">${
        en
          ? `Hello ${escapeHtml(quote.fullName)}, we have received your project request and will get back to you shortly.`
          : `Bonjour ${escapeHtml(quote.fullName)}, nous avons bien reçu votre demande de projet et reviendrons vers vous rapidement.`
      }</p>` +
        rows([
          [en ? "Reference" : "Référence", quote.reference],
          [en ? "Project" : "Projet", quote.projectName],
          ["Services", serviceList],
        ]),
    ),
    text: en
      ? `Hello ${quote.fullName}, we received your request (${quote.reference}). We'll get back to you shortly. — IBISTUDIO`
      : `Bonjour ${quote.fullName}, nous avons bien reçu votre demande (${quote.reference}). Nous revenons vers vous rapidement. — IBISTUDIO`,
  });
  if (sent) await db.update(quotes).set({ clientNotifiedAt: new Date() }).where(eq(quotes.id, quote.id));
  return sent;
}

export async function notifyContact(messageId: string): Promise<void> {
  const db = getDb();
  const [msg] = await db.select().from(contactMessages).where(eq(contactMessages.id, messageId)).limit(1);
  const admin = await adminRecipient();
  if (!msg || !admin) return;
  await sendEmail({
    to: admin,
    replyTo: msg.email,
    subject: `Nouveau message : ${msg.subject}`,
    html: layout(
      "Nouveau message de contact",
      rows([
        ["Nom", msg.fullName],
        ["E-mail", msg.email],
        ["Sujet", msg.subject],
        ["Message", msg.message],
        ["Langue", msg.locale.toUpperCase()],
      ]),
    ),
    text: `Message de ${msg.fullName} <${msg.email}>\nSujet : ${msg.subject}\n\n${msg.message}`,
  });
}
