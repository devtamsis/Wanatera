import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { UPLOADS_DIR } from "@/lib/db";

const MIME_MAP: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".pdf": "application/pdf",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

export async function GET(
  req: Request,
  context: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await context.params;
    const safeName = path.basename(filename);
    if (!/^[a-zA-Z0-9._-]+$/.test(safeName) || safeName !== filename) {
      return NextResponse.json({ error: "Nama file tidak valid." }, { status: 400 });
    }

    const ext = path.extname(safeName).toLowerCase();
    const contentType = MIME_MAP[ext];
    if (!contentType) {
      return NextResponse.json({ error: "Tipe file tidak diizinkan." }, { status: 404 });
    }

    const fullPath = path.join(UPLOADS_DIR, safeName);
    if (!fs.existsSync(fullPath)) {
      return NextResponse.json({ error: "File tidak ditemukan." }, { status: 404 });
    }

    const fileBuffer = fs.readFileSync(fullPath);
    const url = new URL(req.url);
    const isDownload = url.searchParams.get("download") === "1";

    const headers: Record<string, string> = {
      "Content-Type": contentType,
      "Content-Length": String(fileBuffer.byteLength),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
    };

    if (ext === ".pdf" && isDownload) {
      headers["Content-Disposition"] = `attachment; filename="${safeName}"`;
    } else if (ext === ".pdf") {
      headers["Content-Disposition"] = `inline; filename="${safeName}"`;
    }

    return new NextResponse(fileBuffer, { status: 200, headers });
  } catch {
    return NextResponse.json({ error: "Gagal membaca file." }, { status: 500 });
  }
}
