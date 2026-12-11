import { relations } from "drizzle-orm";
import {
  activityLogs,
  categories,
  categoryTranslations,
  clients,
  faqTranslations,
  faqs,
  media,
  postTranslations,
  posts,
  projectImages,
  projectTechnologies,
  projectTranslations,
  projects,
  quoteNotes,
  quoteServices,
  quotes,
  serviceTranslations,
  services,
  technologies,
  testimonialTranslations,
  testimonials,
  users,
} from "./tables";

export const usersRelations = relations(users, ({ many }) => ({
  logs: many(activityLogs),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  translations: many(categoryTranslations),
  projects: many(projects),
}));

export const categoryTranslationsRelations = relations(categoryTranslations, ({ one }) => ({
  category: one(categories, {
    fields: [categoryTranslations.categoryId],
    references: [categories.id],
  }),
}));

export const servicesRelations = relations(services, ({ many }) => ({
  translations: many(serviceTranslations),
  projects: many(projects),
}));

export const serviceTranslationsRelations = relations(serviceTranslations, ({ one }) => ({
  service: one(services, { fields: [serviceTranslations.serviceId], references: [services.id] }),
}));

export const technologiesRelations = relations(technologies, ({ many }) => ({
  projects: many(projectTechnologies),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  category: one(categories, { fields: [projects.categoryId], references: [categories.id] }),
  service: one(services, { fields: [projects.serviceId], references: [services.id] }),
  translations: many(projectTranslations),
  images: many(projectImages),
  technologies: many(projectTechnologies),
}));

export const projectTranslationsRelations = relations(projectTranslations, ({ one }) => ({
  project: one(projects, { fields: [projectTranslations.projectId], references: [projects.id] }),
}));

export const projectImagesRelations = relations(projectImages, ({ one }) => ({
  project: one(projects, { fields: [projectImages.projectId], references: [projects.id] }),
  media: one(media, { fields: [projectImages.mediaId], references: [media.id] }),
}));

export const projectTechnologiesRelations = relations(projectTechnologies, ({ one }) => ({
  project: one(projects, { fields: [projectTechnologies.projectId], references: [projects.id] }),
  technology: one(technologies, {
    fields: [projectTechnologies.technologyId],
    references: [technologies.id],
  }),
}));

export const quotesRelations = relations(quotes, ({ one, many }) => ({
  services: many(quoteServices),
  notes: many(quoteNotes),
  client: one(clients, { fields: [quotes.clientId], references: [clients.id] }),
}));

export const quoteServicesRelations = relations(quoteServices, ({ one }) => ({
  quote: one(quotes, { fields: [quoteServices.quoteId], references: [quotes.id] }),
  service: one(services, { fields: [quoteServices.serviceId], references: [services.id] }),
}));

export const quoteNotesRelations = relations(quoteNotes, ({ one }) => ({
  quote: one(quotes, { fields: [quoteNotes.quoteId], references: [quotes.id] }),
  author: one(users, { fields: [quoteNotes.authorId], references: [users.id] }),
}));

export const clientsRelations = relations(clients, ({ many }) => ({
  quotes: many(quotes),
}));

export const testimonialsRelations = relations(testimonials, ({ one, many }) => ({
  translations: many(testimonialTranslations),
  project: one(projects, { fields: [testimonials.projectId], references: [projects.id] }),
}));

export const testimonialTranslationsRelations = relations(testimonialTranslations, ({ one }) => ({
  testimonial: one(testimonials, {
    fields: [testimonialTranslations.testimonialId],
    references: [testimonials.id],
  }),
}));

export const faqsRelations = relations(faqs, ({ many }) => ({
  translations: many(faqTranslations),
}));

export const faqTranslationsRelations = relations(faqTranslations, ({ one }) => ({
  faq: one(faqs, { fields: [faqTranslations.faqId], references: [faqs.id] }),
}));

export const postsRelations = relations(posts, ({ one, many }) => ({
  translations: many(postTranslations),
  author: one(users, { fields: [posts.authorId], references: [users.id] }),
}));

export const postTranslationsRelations = relations(postTranslations, ({ one }) => ({
  post: one(posts, { fields: [postTranslations.postId], references: [posts.id] }),
}));

export const activityLogsRelations = relations(activityLogs, ({ one }) => ({
  user: one(users, { fields: [activityLogs.userId], references: [users.id] }),
}));

export const mediaRelations = relations(media, ({ one }) => ({
  createdBy: one(users, { fields: [media.createdById], references: [users.id] }),
}));
