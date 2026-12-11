import "server-only";
import { aliasedTable, and, asc, count, desc, eq, exists, ilike, or, sql, type SQL } from "drizzle-orm";
import { getDb } from "@/db";
import {
  activityLogs,
  categories,
  categoryTranslations,
  clients,
  contactMessages,
  faqTranslations,
  faqs,
  media,
  postTranslations,
  posts,
  projectTranslations,
  projects,
  quotes,
  serviceTranslations,
  services,
  testimonials,
  users,
} from "@/db/schema";
import { requireAdmin } from "@/server/auth/guard";
import { likeTerm, type ListQuery } from "./list";

const offset = (q: ListQuery) => (q.page - 1) * q.pageSize;
const order = (col: Parameters<typeof asc>[0], dir: "asc" | "desc") => (dir === "asc" ? asc(col) : desc(col));

/* ───────────── Dashboard ───────────── */

export async function getDashboardStats() {
  await requireAdmin();
  const db = getDb();
  const [[p], [q], [m], recentQuotes, recentActivity, monthly] = await Promise.all([
    db
      .select({
        published: sql<number>`count(*) filter (where ${projects.status} = 'published')::int`,
        drafts: sql<number>`count(*) filter (where ${projects.status} = 'draft')::int`,
      })
      .from(projects),
    db
      .select({
        fresh: sql<number>`count(*) filter (where ${quotes.status} = 'new')::int`,
        pending: sql<number>`count(*) filter (where ${quotes.status} in ('in_review','contacted'))::int`,
        total: sql<number>`count(*)::int`,
      })
      .from(quotes),
    db.select({ unread: sql<number>`count(*) filter (where ${contactMessages.status} = 'unread')::int` }).from(contactMessages),
    db
      .select({ id: quotes.id, reference: quotes.reference, projectName: quotes.projectName, fullName: quotes.fullName, status: quotes.status, createdAt: quotes.createdAt })
      .from(quotes)
      .orderBy(desc(quotes.createdAt))
      .limit(6),
    db
      .select({ id: activityLogs.id, action: activityLogs.action, resourceType: activityLogs.resourceType, createdAt: activityLogs.createdAt, userName: users.name })
      .from(activityLogs)
      .leftJoin(users, eq(users.id, activityLogs.userId))
      .orderBy(desc(activityLogs.createdAt))
      .limit(8),
    db
      .select({
        month: sql<string>`to_char(date_trunc('month', ${quotes.createdAt}), 'YYYY-MM')`,
        total: sql<number>`count(*)::int`,
      })
      .from(quotes)
      .where(sql`${quotes.createdAt} >= date_trunc('month', now()) - interval '5 months'`)
      .groupBy(sql`1`)
      .orderBy(sql`1`),
  ]);
  return { projects: p, quotes: q, messages: m, recentQuotes, recentActivity, monthly };
}

/* ───────────── Projects ───────────── */

export async function listProjectsAdmin(q: ListQuery) {
  await requireAdmin();
  const db = getDb();
  const fr = aliasedTable(projectTranslations, "fr");
  const catTr = aliasedTable(categoryTranslations, "cat_fr");
  const conds: SQL[] = [];
  if (q.filters.status === "draft" || q.filters.status === "published") conds.push(eq(projects.status, q.filters.status));
  if (q.filters.category && /^[0-9a-f-]{36}$/i.test(q.filters.category)) conds.push(eq(projects.categoryId, q.filters.category));
  if (q.q) {
    conds.push(
      exists(
        db
          .select({ one: sql`1` })
          .from(projectTranslations)
          .where(and(eq(projectTranslations.projectId, projects.id), or(ilike(projectTranslations.title, likeTerm(q.q)), ilike(projectTranslations.slug, likeTerm(q.q))))),
      ),
    );
  }
  const where = conds.length ? and(...conds) : undefined;
  const sortCol = { title: fr.title, status: projects.status, sortOrder: projects.sortOrder, updatedAt: projects.updatedAt }[q.sort ?? ""] ?? projects.updatedAt;

  const [rows, [{ total }]] = await Promise.all([
    db
      .select({
        id: projects.id,
        title: fr.title,
        cover: projects.coverImage,
        category: catTr.name,
        status: projects.status,
        featured: projects.featured,
        sortOrder: projects.sortOrder,
        updatedAt: projects.updatedAt,
      })
      .from(projects)
      .leftJoin(fr, and(eq(fr.projectId, projects.id), eq(fr.locale, "fr")))
      .leftJoin(catTr, and(eq(catTr.categoryId, projects.categoryId), eq(catTr.locale, "fr")))
      .where(where)
      .orderBy(order(sortCol, q.dir))
      .limit(q.pageSize)
      .offset(offset(q)),
    db.select({ total: count() }).from(projects).where(where),
  ]);
  return { rows, total };
}

export async function getProjectForEdit(id: string) {
  await requireAdmin();
  return getDb().query.projects.findFirst({
    where: eq(projects.id, id),
    with: {
      translations: true,
      images: { orderBy: (i, { asc: a }) => [a(i.sortOrder)] },
      technologies: { with: { technology: true } },
    },
  });
}

/* ───────────── Catalog options ───────────── */

export async function getCatalogOptions() {
  await requireAdmin();
  const db = getDb();
  const [cats, svcs, projs] = await Promise.all([
    db
      .select({ id: categories.id, name: categoryTranslations.name })
      .from(categories)
      .innerJoin(categoryTranslations, and(eq(categoryTranslations.categoryId, categories.id), eq(categoryTranslations.locale, "fr")))
      .orderBy(asc(categories.sortOrder)),
    db
      .select({ id: services.id, name: serviceTranslations.title })
      .from(services)
      .innerJoin(serviceTranslations, and(eq(serviceTranslations.serviceId, services.id), eq(serviceTranslations.locale, "fr")))
      .orderBy(asc(services.sortOrder)),
    db
      .select({ id: projects.id, name: projectTranslations.title })
      .from(projects)
      .innerJoin(projectTranslations, and(eq(projectTranslations.projectId, projects.id), eq(projectTranslations.locale, "fr")))
      .orderBy(asc(projectTranslations.title)),
  ]);
  return { categories: cats, services: svcs, projects: projs };
}

/* ───────────── Categories ───────────── */

export async function listCategoriesAdmin(q: ListQuery) {
  await requireAdmin();
  const db = getDb();
  const fr = aliasedTable(categoryTranslations, "fr");
  const en = aliasedTable(categoryTranslations, "en");
  const where = q.q ? or(ilike(fr.name, likeTerm(q.q)), ilike(categories.key, likeTerm(q.q))) : undefined;
  const sortCol = { name: fr.name, sortOrder: categories.sortOrder }[q.sort ?? ""] ?? categories.sortOrder;
  const projectCount = db
    .select({ categoryId: projects.categoryId, n: count().as("n") })
    .from(projects)
    .groupBy(projects.categoryId)
    .as("pc");
  const [rows, [{ total }]] = await Promise.all([
    db
      .select({ id: categories.id, name: fr.name, nameEn: en.name, key: categories.key, sortOrder: categories.sortOrder, projects: sql<number>`coalesce(${projectCount.n}, 0)::int` })
      .from(categories)
      .leftJoin(fr, and(eq(fr.categoryId, categories.id), eq(fr.locale, "fr")))
      .leftJoin(en, and(eq(en.categoryId, categories.id), eq(en.locale, "en")))
      .leftJoin(projectCount, eq(projectCount.categoryId, categories.id))
      .where(where)
      .orderBy(q.sort ? order(sortCol, q.dir) : asc(categories.sortOrder))
      .limit(q.pageSize)
      .offset(offset(q)),
    db.select({ total: count() }).from(categories).leftJoin(fr, and(eq(fr.categoryId, categories.id), eq(fr.locale, "fr"))).where(where),
  ]);
  return { rows, total };
}

export async function getCategoryForEdit(id: string) {
  await requireAdmin();
  return getDb().query.categories.findFirst({ where: eq(categories.id, id), with: { translations: true } });
}

/* ───────────── Services ───────────── */

export async function listServicesAdmin(q: ListQuery) {
  await requireAdmin();
  const db = getDb();
  const fr = aliasedTable(serviceTranslations, "fr");
  const conds: SQL[] = [];
  if (q.filters.status === "draft" || q.filters.status === "published") conds.push(eq(services.status, q.filters.status));
  if (q.q) conds.push(or(ilike(fr.title, likeTerm(q.q)), ilike(services.key, likeTerm(q.q)))!);
  const where = conds.length ? and(...conds) : undefined;
  const sortCol = { title: fr.title, status: services.status, sortOrder: services.sortOrder, updatedAt: services.updatedAt }[q.sort ?? ""] ?? services.sortOrder;
  const [rows, [{ total }]] = await Promise.all([
    db
      .select({ id: services.id, title: fr.title, key: services.key, icon: services.icon, status: services.status, sortOrder: services.sortOrder, updatedAt: services.updatedAt })
      .from(services)
      .leftJoin(fr, and(eq(fr.serviceId, services.id), eq(fr.locale, "fr")))
      .where(where)
      .orderBy(q.sort ? order(sortCol, q.dir) : asc(services.sortOrder))
      .limit(q.pageSize)
      .offset(offset(q)),
    db.select({ total: count() }).from(services).leftJoin(fr, and(eq(fr.serviceId, services.id), eq(fr.locale, "fr"))).where(where),
  ]);
  return { rows, total };
}

export async function getServiceForEdit(id: string) {
  await requireAdmin();
  return getDb().query.services.findFirst({ where: eq(services.id, id), with: { translations: true } });
}

/* ───────────── Quotes ───────────── */

export async function listQuotesAdmin(q: ListQuery) {
  await requireAdmin();
  const db = getDb();
  const conds: SQL[] = [];
  const statuses = ["new", "in_review", "contacted", "accepted", "rejected", "archived"] as const;
  const st = statuses.find((s) => s === q.filters.status);
  if (st) conds.push(eq(quotes.status, st));
  if (q.q) {
    const t = likeTerm(q.q);
    conds.push(or(ilike(quotes.reference, t), ilike(quotes.fullName, t), ilike(quotes.email, t), ilike(quotes.projectName, t), ilike(quotes.company, t))!);
  }
  const where = conds.length ? and(...conds) : undefined;
  const sortCol = { reference: quotes.reference, fullName: quotes.fullName, status: quotes.status, createdAt: quotes.createdAt }[q.sort ?? ""] ?? quotes.createdAt;
  const [rows, [{ total }]] = await Promise.all([
    db
      .select({
        id: quotes.id,
        reference: quotes.reference,
        projectName: quotes.projectName,
        fullName: quotes.fullName,
        country: quotes.country,
        budget: quotes.budget,
        currency: quotes.currency,
        status: quotes.status,
        createdAt: quotes.createdAt,
      })
      .from(quotes)
      .where(where)
      .orderBy(order(sortCol, q.dir))
      .limit(q.pageSize)
      .offset(offset(q)),
    db.select({ total: count() }).from(quotes).where(where),
  ]);
  return { rows, total };
}

export async function getQuoteDetail(id: string) {
  await requireAdmin();
  return getDb().query.quotes.findFirst({
    where: eq(quotes.id, id),
    with: {
      services: true,
      client: true,
      notes: { orderBy: (n, { desc: d }) => [d(n.createdAt)], with: { author: { columns: { name: true } } } },
    },
  });
}

/* ───────────── Messages ───────────── */

export async function listMessagesAdmin(q: ListQuery) {
  await requireAdmin();
  const db = getDb();
  const conds: SQL[] = [];
  const st = (["unread", "read", "archived"] as const).find((s) => s === q.filters.status);
  if (st) conds.push(eq(contactMessages.status, st));
  if (q.q) {
    const t = likeTerm(q.q);
    conds.push(or(ilike(contactMessages.fullName, t), ilike(contactMessages.email, t), ilike(contactMessages.subject, t))!);
  }
  const where = conds.length ? and(...conds) : undefined;
  const sortCol = { fullName: contactMessages.fullName, subject: contactMessages.subject, createdAt: contactMessages.createdAt }[q.sort ?? ""] ?? contactMessages.createdAt;
  const [rows, [{ total }]] = await Promise.all([
    db
      .select({ id: contactMessages.id, subject: contactMessages.subject, fullName: contactMessages.fullName, email: contactMessages.email, status: contactMessages.status, createdAt: contactMessages.createdAt })
      .from(contactMessages)
      .where(where)
      .orderBy(order(sortCol, q.dir))
      .limit(q.pageSize)
      .offset(offset(q)),
    db.select({ total: count() }).from(contactMessages).where(where),
  ]);
  return { rows, total };
}

export async function getMessage(id: string) {
  await requireAdmin();
  const [row] = await getDb().select().from(contactMessages).where(eq(contactMessages.id, id)).limit(1);
  return row;
}

/* ───────────── Clients ───────────── */

export async function listClientsAdmin(q: ListQuery) {
  await requireAdmin();
  const db = getDb();
  const t = likeTerm(q.q);
  const where = q.q ? or(ilike(clients.name, t), ilike(clients.company, t), ilike(clients.email, t), ilike(clients.country, t)) : undefined;
  const sortCol = { name: clients.name, company: clients.company, createdAt: clients.createdAt }[q.sort ?? ""] ?? clients.createdAt;
  const quoteCount = db.select({ clientId: quotes.clientId, n: count().as("n") }).from(quotes).groupBy(quotes.clientId).as("qc");
  const [rows, [{ total }]] = await Promise.all([
    db
      .select({ id: clients.id, name: clients.name, company: clients.company, email: clients.email, country: clients.country, quotes: sql<number>`coalesce(${quoteCount.n}, 0)::int`, createdAt: clients.createdAt })
      .from(clients)
      .leftJoin(quoteCount, eq(quoteCount.clientId, clients.id))
      .where(where)
      .orderBy(order(sortCol, q.dir))
      .limit(q.pageSize)
      .offset(offset(q)),
    db.select({ total: count() }).from(clients).where(where),
  ]);
  return { rows, total };
}

export async function getClientForEdit(id: string) {
  await requireAdmin();
  return getDb().query.clients.findFirst({
    where: eq(clients.id, id),
    with: { quotes: { columns: { id: true, reference: true, projectName: true, status: true, createdAt: true }, orderBy: (x, { desc: d }) => [d(x.createdAt)] } },
  });
}

/* ───────────── Testimonials ───────────── */

export async function listTestimonialsAdmin(q: ListQuery) {
  await requireAdmin();
  const db = getDb();
  const conds: SQL[] = [];
  if (q.filters.status === "draft" || q.filters.status === "published") conds.push(eq(testimonials.status, q.filters.status));
  if (q.q) conds.push(or(ilike(testimonials.authorName, likeTerm(q.q)), ilike(testimonials.company, likeTerm(q.q)))!);
  const where = conds.length ? and(...conds) : undefined;
  const [rows, [{ total }]] = await Promise.all([
    db
      .select({ id: testimonials.id, authorName: testimonials.authorName, company: testimonials.company, status: testimonials.status, sortOrder: testimonials.sortOrder, updatedAt: testimonials.updatedAt })
      .from(testimonials)
      .where(where)
      .orderBy(asc(testimonials.sortOrder), desc(testimonials.updatedAt))
      .limit(q.pageSize)
      .offset(offset(q)),
    db.select({ total: count() }).from(testimonials).where(where),
  ]);
  return { rows, total };
}

export async function getTestimonialForEdit(id: string) {
  await requireAdmin();
  return getDb().query.testimonials.findFirst({ where: eq(testimonials.id, id), with: { translations: true } });
}

/* ───────────── FAQ ───────────── */

export async function listFaqsAdmin(q: ListQuery) {
  await requireAdmin();
  const db = getDb();
  const fr = aliasedTable(faqTranslations, "fr");
  const conds: SQL[] = [];
  if (q.filters.status === "draft" || q.filters.status === "published") conds.push(eq(faqs.status, q.filters.status));
  if (q.q) conds.push(or(ilike(fr.question, likeTerm(q.q)), ilike(fr.answer, likeTerm(q.q)))!);
  const where = conds.length ? and(...conds) : undefined;
  const [rows, [{ total }]] = await Promise.all([
    db
      .select({ id: faqs.id, question: fr.question, status: faqs.status, sortOrder: faqs.sortOrder, updatedAt: faqs.updatedAt })
      .from(faqs)
      .leftJoin(fr, and(eq(fr.faqId, faqs.id), eq(fr.locale, "fr")))
      .where(where)
      .orderBy(asc(faqs.sortOrder))
      .limit(q.pageSize)
      .offset(offset(q)),
    db.select({ total: count() }).from(faqs).leftJoin(fr, and(eq(fr.faqId, faqs.id), eq(fr.locale, "fr"))).where(where),
  ]);
  return { rows, total };
}

export async function getFaqForEdit(id: string) {
  await requireAdmin();
  return getDb().query.faqs.findFirst({ where: eq(faqs.id, id), with: { translations: true } });
}

/* ───────────── Blog ───────────── */

export async function listPostsAdmin(q: ListQuery) {
  await requireAdmin();
  const db = getDb();
  const fr = aliasedTable(postTranslations, "fr");
  const conds: SQL[] = [];
  if (q.filters.status === "draft" || q.filters.status === "published") conds.push(eq(posts.status, q.filters.status));
  if (q.q) conds.push(or(ilike(fr.title, likeTerm(q.q)), ilike(fr.slug, likeTerm(q.q)))!);
  const where = conds.length ? and(...conds) : undefined;
  const sortCol = { title: fr.title, status: posts.status, publishedAt: posts.publishedAt, updatedAt: posts.updatedAt }[q.sort ?? ""] ?? posts.updatedAt;
  const [rows, [{ total }]] = await Promise.all([
    db
      .select({ id: posts.id, title: fr.title, cover: posts.coverImage, status: posts.status, publishedAt: posts.publishedAt, updatedAt: posts.updatedAt })
      .from(posts)
      .leftJoin(fr, and(eq(fr.postId, posts.id), eq(fr.locale, "fr")))
      .where(where)
      .orderBy(order(sortCol, q.dir))
      .limit(q.pageSize)
      .offset(offset(q)),
    db.select({ total: count() }).from(posts).leftJoin(fr, and(eq(fr.postId, posts.id), eq(fr.locale, "fr"))).where(where),
  ]);
  return { rows, total };
}

export async function getPostForEdit(id: string) {
  await requireAdmin();
  return getDb().query.posts.findFirst({ where: eq(posts.id, id), with: { translations: true } });
}

/* ───────────── Media ───────────── */

export type MediaItem = typeof media.$inferSelect;

export async function listMediaAdmin(q: ListQuery) {
  await requireAdmin();
  const db = getDb();
  const conds: SQL[] = [];
  const kind = (["image", "video", "document"] as const).find((k) => k === q.filters.kind);
  if (kind) conds.push(eq(media.kind, kind));
  if (q.q) {
    const t = likeTerm(q.q);
    conds.push(or(ilike(media.originalFilename, t), ilike(media.altFr, t), ilike(media.altEn, t), ilike(media.url, t))!);
  }
  const where = conds.length ? and(...conds) : undefined;
  const [rows, [{ total }]] = await Promise.all([
    db.select().from(media).where(where).orderBy(desc(media.createdAt)).limit(24).offset((q.page - 1) * 24),
    db.select({ total: count() }).from(media).where(where),
  ]);
  return { rows, total, pageSize: 24 };
}

/* ───────────── Activity ───────────── */

export async function listActivityAdmin(q: ListQuery) {
  await requireAdmin();
  const db = getDb();
  const conds: SQL[] = [];
  if (q.filters.resource) conds.push(eq(activityLogs.resourceType, q.filters.resource));
  if (q.q) conds.push(or(ilike(activityLogs.action, likeTerm(q.q)), ilike(users.name, likeTerm(q.q)))!);
  const where = conds.length ? and(...conds) : undefined;
  const [rows, [{ total }]] = await Promise.all([
    db
      .select({
        id: activityLogs.id,
        action: activityLogs.action,
        resourceType: activityLogs.resourceType,
        resourceId: activityLogs.resourceId,
        metadata: activityLogs.metadata,
        createdAt: activityLogs.createdAt,
        userName: users.name,
      })
      .from(activityLogs)
      .leftJoin(users, eq(users.id, activityLogs.userId))
      .where(where)
      .orderBy(desc(activityLogs.createdAt))
      .limit(q.pageSize)
      .offset(offset(q)),
    db.select({ total: count() }).from(activityLogs).leftJoin(users, eq(users.id, activityLogs.userId)).where(where),
  ]);
  return { rows, total };
}

export async function listTechnologies() {
  await requireAdmin();
  return getDb().query.technologies.findMany({ orderBy: (t, { asc: a }) => [a(t.name)] });
}

