import { pgEnum } from "drizzle-orm/pg-core";

export const localeEnum = pgEnum("locale", ["fr", "en"]);
export const publishStatusEnum = pgEnum("publish_status", ["draft", "published"]);
export const userRoleEnum = pgEnum("user_role", ["admin"]);

export const quoteStatusEnum = pgEnum("quote_status", [
  "new",
  "in_review",
  "contacted",
  "accepted",
  "rejected",
  "archived",
]);

export const quoteBudgetEnum = pgEnum("quote_budget", [
  "lt_2000",
  "2000_5000",
  "5000_10000",
  "10000_25000",
  "gt_25000",
  "tbd",
]);

export const currencyEnum = pgEnum("currency", ["MAD", "EUR", "USD"]);

export const quoteTimelineEnum = pgEnum("quote_timeline", [
  "asap",
  "one_month",
  "three_months",
  "flexible",
]);

export const contactMethodEnum = pgEnum("contact_method", ["email", "phone", "whatsapp"]);

export const messageStatusEnum = pgEnum("message_status", ["unread", "read", "archived"]);

export const mediaSourceEnum = pgEnum("media_source", ["cloudinary", "external"]);
export const mediaKindEnum = pgEnum("media_kind", ["image", "video", "document"]);
