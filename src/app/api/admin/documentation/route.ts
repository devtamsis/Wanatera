import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { getDocumentation } from "@/lib/content";
import { dbRun, logActivity } from "@/lib/db";
import { resolveMediaUrls } from "@/lib/media";
import { documentationSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAdminApi(["super_admin", "editor", "viewer"]);
  if ("error" in auth) return auth.error;
  return NextResponse.json({ items: await getDocumentation() });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = documentationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data dokumentasi tidak valid." },
        { status: 400 }
      );
    }

    const resolved = resolveMediaUrls(
      parsed.data.media_url,
      parsed.data.media_type,
      parsed.data.source_type
    );
    const finalThumb = parsed.data.thumbnail_url || resolved.thumbnailUrl || "";

    const result = await dbRun(
      `INSERT INTO documentation
        (title, category, description, media_type, source_type, media_url, thumbnail_url, event_date, location, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        parsed.data.title,
        parsed.data.category,
        parsed.data.description || "",
        parsed.data.media_type,
        parsed.data.source_type,
        parsed.data.media_url,
        finalThumb,
        parsed.data.event_date || "",
        parsed.data.location || "",
        parsed.data.sort_order ?? 0,
      ]
    );

    await logActivity(
      { id: auth.admin.id, name: auth.admin.name },
      "CREATE",
      "Dokumentasi",
      `Menambah dokumentasi: ${parsed.data.title}`
    );
    revalidatePath("/");
    revalidatePath("/dokumentasi");
    return NextResponse.json({ ok: true, id: result.lastInsertRowid }, { status: 201 });
  } catch (err) {
    console.error("Create doc error:", err);
    return NextResponse.json({ error: "Gagal menambah dokumentasi." }, { status: 500 });
  }
}
