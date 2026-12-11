import { z } from "zod";
import { optString, optUrl, publishStatus, reqString, slugField, V } from "./common";

const localized = <T extends z.ZodTypeAny>(s: T) => z.object({ fr: s, en: s });

/* Projects */
export const projectTranslationSchema = z.object({
  title: reqString(180),
  slug: slugField,
  excerpt: z.string().trim().max(320, { error: V.tooLong }),
  description: z.string().trim().max(20000, { error: V.tooLong }),
  coverAlt: z.string().trim().max(255, { error: V.tooLong }),
  seoTitle: z.string().trim().max(160, { error: V.tooLong }),
  seoDescription: z.string().trim().max(320, { error: V.tooLong }),
});

export const galleryImageSchema = z.object({
  url: z.string().trim().min(1).max(1000),
  mediaId: z.string().uuid().nullable().optional(),
  altFr: z.string().trim().max(255),
  altEn: z.string().trim().max(255),
});

export const projectSchema = z.object({
  translations: localized(projectTranslationSchema),
  categoryId: z.string().uuid().nullable(),
  serviceId: z.string().uuid().nullable(),
  coverImage: z.string().trim().max(1000),
  videoUrl: optUrl,
  clientName: optString(160),
  completedAt: z
    .string()
    .trim()
    .regex(/^(\d{4}-\d{2}-\d{2})?$/, { error: V.invalid }),
  websiteUrl: optUrl,
  githubUrl: optUrl,
  featured: z.boolean(),
  status: publishStatus,
  sortOrder: z.number().int().min(0).max(100000),
  technologies: z.array(z.string().trim().min(1).max(80)).max(30),
  gallery: z.array(galleryImageSchema).max(40),
});
export type ProjectFormValues = z.input<typeof projectSchema>;

/* Categories */
export const categorySchema = z.object({
  key: slugField,
  sortOrder: z.number().int().min(0).max(100000),
  translations: localized(z.object({ name: reqString(120), slug: slugField })),
});
export type CategoryFormValues = z.input<typeof categorySchema>;

/* Services */
export const serviceSchema = z.object({
  key: slugField,
  icon: z.string().trim().min(1).max(60),
  status: publishStatus,
  sortOrder: z.number().int().min(0).max(100000),
  translations: localized(
    z.object({
      title: reqString(160),
      slug: slugField,
      shortDescription: reqString(600),
      description: z.string().trim().max(20000),
      features: z.string().trim().max(4000),
      seoTitle: z.string().trim().max(160),
      seoDescription: z.string().trim().max(320),
    }),
  ),
});
export type ServiceFormValues = z.input<typeof serviceSchema>;

/* Testimonials */
export const testimonialSchema = z.object({
  authorName: reqString(120),
  company: z.string().trim().max(160),
  avatarUrl: z.string().trim().max(1000),
  projectId: z.string().uuid().nullable(),
  status: publishStatus,
  sortOrder: z.number().int().min(0).max(100000),
  translations: localized(
    z.object({ authorRole: z.string().trim().max(160), content: reqString(2000, 10) }),
  ),
});
export type TestimonialFormValues = z.input<typeof testimonialSchema>;

/* FAQ */
export const faqSchema = z.object({
  status: publishStatus,
  sortOrder: z.number().int().min(0).max(100000),
  translations: localized(z.object({ question: reqString(300), answer: reqString(5000) })),
});
export type FaqFormValues = z.input<typeof faqSchema>;

/* Blog */
export const postSchema = z.object({
  coverImage: z.string().trim().max(1000),
  status: publishStatus,
  publishedAt: z
    .string()
    .trim()
    .regex(/^(\d{4}-\d{2}-\d{2})?$/, { error: V.invalid }),
  translations: localized(
    z.object({
      title: reqString(200),
      slug: slugField,
      excerpt: z.string().trim().max(400),
      content: z.string().trim().max(60000),
      coverAlt: z.string().trim().max(255),
      seoTitle: z.string().trim().max(160),
      seoDescription: z.string().trim().max(320),
    }),
  ),
});
export type PostFormValues = z.input<typeof postSchema>;

/* Clients */
export const clientSchema = z.object({
  name: reqString(160),
  company: z.string().trim().max(160),
  email: z.union([z.literal(""), z.email({ error: V.email })]),
  phone: z.string().trim().max(40),
  country: z.string().trim().max(80),
  website: z.union([z.literal(""), z.url({ protocol: /^https?$/, error: V.url })]),
  notes: z.string().trim().max(5000),
});
export type ClientFormValues = z.input<typeof clientSchema>;

/* Quotes */
export const QUOTE_STATUSES = ["new", "in_review", "contacted", "accepted", "rejected", "archived"] as const;
export const quoteStatusSchema = z.enum(QUOTE_STATUSES);

/* Profile */
export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, { error: V.required }).max(200),
    newPassword: z.string().min(12, { error: V.tooShort }).max(200),
    confirmPassword: z.string().min(1, { error: V.required }).max(200),
  })
  .refine((d) => d.newPassword === d.confirmPassword, { error: "mismatch", path: ["confirmPassword"] });

export const profileSchema = z.object({ name: reqString(120) });

/* Media */
export const mediaUpdateSchema = z.object({
  altFr: z.string().trim().max(255),
  altEn: z.string().trim().max(255),
});
export const externalMediaSchema = z.object({
  url: z.url({ protocol: /^https$/, error: V.url }).max(1000),
  altFr: z.string().trim().max(255),
  altEn: z.string().trim().max(255),
});
