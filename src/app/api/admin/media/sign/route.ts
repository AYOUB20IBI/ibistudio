import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin, UnauthorizedError } from "@/server/auth/guard";
import { cloudinaryConfigured, getCloudinary, MEDIA_FOLDER, UPLOAD_RULES, resourceTypeFor } from "@/lib/cloudinary";
import { rateLimit } from "@/lib/security/rate-limit";

const bodySchema = z.object({ kind: z.enum(["image", "video", "document"]) });

/**
 * Issues a short-lived signature for a direct browser → Cloudinary upload.
 * Files never transit through the Vercel function.
 */
export async function POST(request: NextRequest) {
  try {
    // CSRF: only accept same-origin requests carrying the admin session cookie.
    const origin = request.headers.get("origin");
    if (!origin || new URL(origin).host !== request.headers.get("host")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const user = await requireAdmin();
    if (!(await rateLimit("upload", user.id))) {
      return NextResponse.json({ error: "Trop d’envois. Réessayez dans quelques minutes." }, { status: 429 });
    }
    if (!cloudinaryConfigured()) {
      return NextResponse.json({ error: "Cloudinary n’est pas configuré." }, { status: 503 });
    }
    const parsed = bodySchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Requête invalide." }, { status: 400 });

    const { kind } = parsed.data;
    const cloudinary = getCloudinary();
    const timestamp = Math.round(Date.now() / 1000);
    const params = {
      timestamp,
      folder: `${MEDIA_FOLDER}/${kind}`,
      allowed_formats: UPLOAD_RULES[kind].formats.join(","),
    };
    const signature = cloudinary.utils.api_sign_request(params, process.env.CLOUDINARY_API_SECRET!);

    return NextResponse.json(
      {
        ...params,
        signature,
        apiKey: process.env.CLOUDINARY_API_KEY,
        cloudName: process.env.CLOUDINARY_CLOUD_NAME,
        resourceType: resourceTypeFor(kind),
        maxBytes: UPLOAD_RULES[kind].maxBytes,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof UnauthorizedError) return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
    console.error("[media/sign]", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
