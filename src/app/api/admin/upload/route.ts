import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { logActivity, UPLOADS_DIR } from "@/lib/db";

const ALLOWED_TYPES: Record<string, { ext: string[]; maxBytes: number; kind: string }> = {
  "image/jpeg": { ext: [".jpg", ".jpeg"], maxBytes: 8 * 1024 * 1024, kind: "image" },
  "image/png": { ext: [".png"], maxBytes: 8 * 1024 * 1024, kind: "image" },
  "image/webp": { ext: [".webp"], maxBytes: 8 * 1024 * 1024, kind: "image" },
  "image/gif": { ext: [".gif"], maxBytes: 8 * 1024 * 1024, kind: "image" },
  "application/pdf": { ext: [".pdf"], maxBytes: 15 * 1024 * 1024, kind: "pdf" },
  "video/mp4": { ext: [".mp4"], maxBytes: 25 * 1024 * 1024, kind: "video" },
  "video/webm": { ext: [".webm"], maxBytes: 25 * 1024 * 1024, kind: "video" },
};

export async function POST(req: Request) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Tidak ada file yang diunggah." }, { status: 400 });
    }

    const rule = ALLOWED_TYPES[file.type];
    if (!rule) {
      return NextResponse.json(
        {
          error:
            "Format file tidak didukung. Gunakan JPG, PNG, WebP, GIF, PDF, MP4, atau WebM.",
        },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > rule.maxBytes) {
      const mb = Math.round(rule.maxBytes / (1024 * 1024));
      return NextResponse.json(
        { error: `Ukuran file harus di bawah ${mb} MB.` },
        { status: 400 }
      );
    }

    const origExt = path.extname(file.name).toLowerCase();
    const safeExt = rule.ext.includes(origExt) ? origExt : rule.ext[0];
    const filename = `${rule.kind}-${Date.now()}-${crypto.randomBytes(6).toString("hex")}${safeExt}`;

    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    const bytes = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(path.join(UPLOADS_DIR, filename), bytes);

    const url = `/api/uploads/${filename}`;
    await logActivity(
      { id: auth.admin.id, name: auth.admin.name },
      "UPLOAD",
      "Media",
      `Mengunggah ${file.name} (${Math.round(file.size / 1024)} KB)`
    );

    return NextResponse.json({
      ok: true,
      url,
      filename,
      originalName: file.name,
      kind: rule.kind,
      size: file.size,
    });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Gagal mengunggah file." }, { status: 500 });
  }
}
