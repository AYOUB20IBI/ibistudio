import "server-only";
import { v2 as cloudinary } from "cloudinary";

let configured = false;

export function cloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
  );
}

export function getCloudinary() {
  if (!cloudinaryConfigured()) throw new Error("Cloudinary is not configured.");
  if (!configured) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    configured = true;
  }
  return cloudinary;
}

export const MEDIA_FOLDER = "ibistudio";

export const UPLOAD_RULES = {
  image: { formats: ["jpg", "jpeg", "png", "webp", "avif", "gif", "svg"], maxBytes: 10 * 1024 * 1024 },
  video: { formats: ["mp4", "webm", "mov"], maxBytes: 100 * 1024 * 1024 },
  document: { formats: ["pdf"], maxBytes: 20 * 1024 * 1024 },
} as const;

export type UploadKind = keyof typeof UPLOAD_RULES;

export function resourceTypeFor(kind: UploadKind): "image" | "video" | "raw" {
  // PDFs are uploaded as "image" so Cloudinary can render previews; access stays read-only.
  return kind === "video" ? "video" : "image";
}
