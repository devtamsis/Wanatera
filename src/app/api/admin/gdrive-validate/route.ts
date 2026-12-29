import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth";
import { validateGoogleDriveUrl } from "@/lib/gdrive";

const validateSchema = z.object({
  url: z.string().trim().min(1, "Link Google Drive wajib diisi").max(2000),
  mediaType: z.enum(["image", "video"]).optional().default("image"),
});

export async function POST(req: Request) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = validateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "URL tidak valid." },
        { status: 400 }
      );
    }

    const result = await validateGoogleDriveUrl(parsed.data.url, parsed.data.mediaType);
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  } catch (err) {
    console.error("GDrive validate error:", err);
    return NextResponse.json(
      { ok: false, error: "Gagal memvalidasi link Google Drive." },
      { status: 500 }
    );
  }
}
