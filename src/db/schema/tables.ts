import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import {
  contactMethodEnum,
  currencyEnum,
  localeEnum,
  mediaKindEnum,
  mediaSourceEnum,
  messageStatusEnum,
  publishStatusEnum,
  quoteBudgetEnum,
  quoteStatusEnum,
  quoteTimelineEnum,
  userRoleEnum,
} from "./enums";

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

/* ───────────────────────── Users ───────────────────────── */

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 120 }).notNull(),
    email: varchar("email", { length: 254 }).notNull(),
    passwordHash: text("password_hash").notNull(),
    role: userRoleEnum("role").notNull().default("admin"),
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [uniqueIndex("users_email_uq").on(t.email)],
);

/* ───────────────────────── Media ───────────────────────── */

export const media = pgTable(
  "media",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    source: mediaSourceEnum("source").notNull().default("cloudinary"),
    kind: mediaKindEnum("kind").notNull().default("image"),
    publicId: varchar("public_id", { length: 255 }),
    url: text("url").notNull(),
    format: varchar("format", { length: 20 }),
    bytes: integer("bytes"),
    width: integer("width"),
    height: integer("height"),
    originalFilename: varchar("original_filename", { length: 255 }),
    altFr: varchar("alt_fr", { length: 255 }),
    altEn: varchar("alt_en", { length: 255 }),
    createdById: uuid("created_by_id").references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("media_public_id_uq").on(t.publicId),
    uniqueIndex("media_url_uq").on(t.url),
    index("media_kind_idx").on(t.kind),
    index("media_created_idx").on(t.createdAt),
  ],
);

/* ───────────────────────── Categories ───────────────────────── */

export const categories = pgTable(
  "categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    key: varchar("key", { length: 60 }).notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (t) => [uniqueIndex("categories_key_uq").on(t.key)],
);

export const categoryTranslations = pgTable(
  "category_translations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
    locale: localeEnum("locale").notNull(),
    name: varchar("name", { length: 120 }).notNull(),
    slug: varchar("slug", { length: 140 }).notNull(),
  },
  (t) => [
    uniqueIndex("category_tr_uq").on(t.categoryId, t.locale),
    uniqueIndex("category_tr_slug_uq").on(t.locale, t.slug),
  ],
);

/* ───────────────────────── Technologies ───────────────────────── */

export const technologies = pgTable(
  "technologies",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 80 }).notNull(),
    slug: varchar("slug", { length: 80 }).notNull(),
    ...timestamps,
  },
  (t) => [uniqueIndex("technologies_slug_uq").on(t.slug)],
);

/* ───────────────────────── Services ───────────────────────── */

export const services = pgTable(
  "services",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    key: varchar("key", { length: 60 }).notNull(),
    icon: varchar("icon", { length: 60 }).notNull().default("sparkles"),
    status: publishStatusEnum("status").notNull().default("draft"),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("services_key_uq").on(t.key),
    index("services_status_order_idx").on(t.status, t.sortOrder),
  ],
);

export const serviceTranslations = pgTable(
  "service_translations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    serviceId: uuid("service_id")
      .notNull()
      .references(() => services.id, { onDelete: "cascade" }),
    locale: localeEnum("locale").notNull(),
    slug: varchar("slug", { length: 140 }).notNull(),
    title: varchar("title", { length: 160 }).notNull(),
    shortDescription: text("short_description").notNull(),
    description: text("description").notNull().default(""),
    features: jsonb("features").$type<string[]>().notNull().default([]),
    seoTitle: varchar("seo_title", { length: 160 }),
    seoDescription: varchar("seo_description", { length: 320 }),
  },
  (t) => [
    uniqueIndex("service_tr_uq").on(t.serviceId, t.locale),
    uniqueIndex("service_tr_slug_uq").on(t.locale, t.slug),
  ],
);

/* ───────────────────────── Projects ───────────────────────── */

export const projects = pgTable(
  "projects",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    categoryId: uuid("category_id").references(() => categories.id, { onDelete: "set null" }),
    serviceId: uuid("service_id").references(() => services.id, { onDelete: "set null" }),
    coverImage: text("cover_image"),
    videoUrl: text("video_url"),
    clientName: varchar("client_name", { length: 160 }),
    completedAt: date("completed_at"),
    websiteUrl: text("website_url"),
    githubUrl: text("github_url"),
    featured: boolean("featured").notNull().default(false),
    status: publishStatusEnum("status").notNull().default("draft"),
    sortOrder: integer("sort_order").notNull().default(0),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    index("projects_status_order_idx").on(t.status, t.sortOrder),
    index("projects_featured_idx").on(t.featured),
    index("projects_category_idx").on(t.categoryId),
    index("projects_service_idx").on(t.serviceId),
  ],
);

export const projectTranslations = pgTable(
  "project_translations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    locale: localeEnum("locale").notNull(),
    slug: varchar("slug", { length: 160 }).notNull(),
    title: varchar("title", { length: 180 }).notNull(),
    excerpt: varchar("excerpt", { length: 320 }).notNull().default(""),
    description: text("description").notNull().default(""),
    coverAlt: varchar("cover_alt", { length: 255 }),
    seoTitle: varchar("seo_title", { length: 160 }),
    seoDescription: varchar("seo_description", { length: 320 }),
  },
  (t) => [
    uniqueIndex("project_tr_uq").on(t.projectId, t.locale),
    uniqueIndex("project_tr_slug_uq").on(t.locale, t.slug),
  ],
);

export const projectImages = pgTable(
  "project_images",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    mediaId: uuid("media_id").references(() => media.id, { onDelete: "set null" }),
    url: text("url").notNull(),
    altFr: varchar("alt_fr", { length: 255 }),
    altEn: varchar("alt_en", { length: 255 }),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("project_images_project_idx").on(t.projectId, t.sortOrder),
    index("project_images_media_idx").on(t.mediaId),
  ],
);

export const projectTechnologies = pgTable(
  "project_technologies",
  {
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    technologyId: uuid("technology_id")
      .notNull()
      .references(() => technologies.id, { onDelete: "cascade" }),
  },
  (t) => [
    primaryKey({ columns: [t.projectId, t.technologyId] }),
    index("project_tech_tech_idx").on(t.technologyId),
  ],
);

/* ───────────────────────── Clients ───────────────────────── */

export const clients = pgTable(
  "clients",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 160 }).notNull(),
    company: varchar("company", { length: 160 }),
    email: varchar("email", { length: 254 }),
    phone: varchar("phone", { length: 40 }),
    country: varchar("country", { length: 80 }),
    website: text("website"),
    notes: text("notes"),
    ...timestamps,
  },
  (t) => [index("clients_email_idx").on(t.email), index("clients_name_idx").on(t.name)],
);

/* ───────────────────────── Quotes ───────────────────────── */

export const quotes = pgTable(
  "quotes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    reference: varchar("reference", { length: 32 }).notNull(),
    status: quoteStatusEnum("status").notNull().default("new"),
    locale: localeEnum("locale").notNull().default("fr"),
    projectName: varchar("project_name", { length: 160 }).notNull(),
    description: text("description").notNull(),
    existingUrl: text("existing_url"),
    desiredFeatures: text("desired_features"),
    budget: quoteBudgetEnum("budget").notNull(),
    currency: currencyEnum("currency").notNull().default("MAD"),
    timeline: quoteTimelineEnum("timeline").notNull(),
    fullName: varchar("full_name", { length: 120 }).notNull(),
    company: varchar("company", { length: 160 }),
    email: varchar("email", { length: 254 }).notNull(),
    phone: varchar("phone", { length: 40 }),
    country: varchar("country", { length: 80 }).notNull(),
    preferredContact: contactMethodEnum("preferred_contact").notNull().default("email"),
    consentAt: timestamp("consent_at", { withTimezone: true }).notNull(),
    fingerprint: varchar("fingerprint", { length: 64 }).notNull(),
    clientId: uuid("client_id").references(() => clients.id, { onDelete: "set null" }),
    adminNotifiedAt: timestamp("admin_notified_at", { withTimezone: true }),
    clientNotifiedAt: timestamp("client_notified_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("quotes_reference_uq").on(t.reference),
    index("quotes_status_created_idx").on(t.status, t.createdAt),
    index("quotes_fingerprint_idx").on(t.fingerprint, t.createdAt),
    index("quotes_email_idx").on(t.email),
    index("quotes_client_idx").on(t.clientId),
  ],
);

export const quoteServices = pgTable(
  "quote_services",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    quoteId: uuid("quote_id")
      .notNull()
      .references(() => quotes.id, { onDelete: "cascade" }),
    serviceId: uuid("service_id").references(() => services.id, { onDelete: "set null" }),
    /** Snapshot of the service title at submission time (kept if the service is deleted). */
    serviceTitle: varchar("service_title", { length: 160 }).notNull(),
  },
  (t) => [
    index("quote_services_quote_idx").on(t.quoteId),
    index("quote_services_service_idx").on(t.serviceId),
  ],
);

export const quoteNotes = pgTable(
  "quote_notes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    quoteId: uuid("quote_id")
      .notNull()
      .references(() => quotes.id, { onDelete: "cascade" }),
    authorId: uuid("author_id").references(() => users.id, { onDelete: "set null" }),
    content: text("content").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("quote_notes_quote_idx").on(t.quoteId, t.createdAt)],
);

/* ───────────────────────── Contact ───────────────────────── */

export const contactMessages = pgTable(
  "contact_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    fullName: varchar("full_name", { length: 120 }).notNull(),
    email: varchar("email", { length: 254 }).notNull(),
    subject: varchar("subject", { length: 200 }).notNull(),
    message: text("message").notNull(),
    locale: localeEnum("locale").notNull().default("fr"),
    status: messageStatusEnum("status").notNull().default("unread"),
    consentAt: timestamp("consent_at", { withTimezone: true }).notNull(),
    fingerprint: varchar("fingerprint", { length: 64 }).notNull(),
    readAt: timestamp("read_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    index("contact_status_created_idx").on(t.status, t.createdAt),
    index("contact_fingerprint_idx").on(t.fingerprint, t.createdAt),
  ],
);

/* ───────────────────────── Testimonials ───────────────────────── */

export const testimonials = pgTable(
  "testimonials",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    authorName: varchar("author_name", { length: 120 }).notNull(),
    company: varchar("company", { length: 160 }),
    avatarUrl: text("avatar_url"),
    projectId: uuid("project_id").references(() => projects.id, { onDelete: "set null" }),
    status: publishStatusEnum("status").notNull().default("draft"),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (t) => [index("testimonials_status_order_idx").on(t.status, t.sortOrder)],
);

export const testimonialTranslations = pgTable(
  "testimonial_translations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    testimonialId: uuid("testimonial_id")
      .notNull()
      .references(() => testimonials.id, { onDelete: "cascade" }),
    locale: localeEnum("locale").notNull(),
    authorRole: varchar("author_role", { length: 160 }),
    content: text("content").notNull(),
  },
  (t) => [uniqueIndex("testimonial_tr_uq").on(t.testimonialId, t.locale)],
);

/* ───────────────────────── FAQ ───────────────────────── */

export const faqs = pgTable(
  "faqs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    status: publishStatusEnum("status").notNull().default("published"),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (t) => [index("faqs_status_order_idx").on(t.status, t.sortOrder)],
);

export const faqTranslations = pgTable(
  "faq_translations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    faqId: uuid("faq_id")
      .notNull()
      .references(() => faqs.id, { onDelete: "cascade" }),
    locale: localeEnum("locale").notNull(),
    question: varchar("question", { length: 300 }).notNull(),
    answer: text("answer").notNull(),
  },
  (t) => [uniqueIndex("faq_tr_uq").on(t.faqId, t.locale)],
);

/* ───────────────────────── Blog ───────────────────────── */

export const posts = pgTable(
  "posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    coverImage: text("cover_image"),
    status: publishStatusEnum("status").notNull().default("draft"),
    authorId: uuid("author_id").references(() => users.id, { onDelete: "set null" }),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [index("posts_status_published_idx").on(t.status, t.publishedAt)],
);

export const postTranslations = pgTable(
  "post_translations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    postId: uuid("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    locale: localeEnum("locale").notNull(),
    slug: varchar("slug", { length: 160 }).notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    excerpt: varchar("excerpt", { length: 400 }).notNull().default(""),
    content: text("content").notNull().default(""),
    coverAlt: varchar("cover_alt", { length: 255 }),
    seoTitle: varchar("seo_title", { length: 160 }),
    seoDescription: varchar("seo_description", { length: 320 }),
  },
  (t) => [
    uniqueIndex("post_tr_uq").on(t.postId, t.locale),
    uniqueIndex("post_tr_slug_uq").on(t.locale, t.slug),
  ],
);

/* ───────────────────────── Settings & logs ───────────────────────── */

export const settings = pgTable("settings", {
  key: varchar("key", { length: 60 }).primaryKey(),
  value: jsonb("value").notNull(),
  updatedById: uuid("updated_by_id").references(() => users.id, { onDelete: "set null" }),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const activityLogs = pgTable(
  "activity_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    action: varchar("action", { length: 60 }).notNull(),
    resourceType: varchar("resource_type", { length: 40 }).notNull(),
    resourceId: varchar("resource_id", { length: 64 }),
    metadata: jsonb("metadata").$type<Record<string, string | number | boolean | null>>(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("activity_created_idx").on(t.createdAt),
    index("activity_user_idx").on(t.userId),
    index("activity_resource_idx").on(t.resourceType, t.resourceId),
  ],
);
