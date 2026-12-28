import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { getDb, logActivity } from "@/lib/db";
import { resolveMediaUrls } from "@/lib/media";
import { documentationSchema } from "@/lib/validators";

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "ID dokumentasi tidak valid." }, { status: 400 });
  }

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

    const db = getDb();
    const info = db
      .prepare(
        `UPDATE documentation
         SET title = ?, category = ?, description = ?, media_type = ?, source_type = ?,
             media_url = ?, thumbnail_url = ?, event_date = ?, location = ?, sort_order = ?,
             updated_at = datetime('now')
         WHERE id = ?`
      )
      .run(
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
        id
      );

    if (info.changes === 0) {
      return NextResponse.json({ error: "Dokumentasi tidak ditemukan." }, { status: 404 });
    }

    logActivity(
      { id: auth.admin.id, name: auth.admin.name },
      "UPDATE",
      "Dokumentasi",
      `Memperbarui dokumentasi: ${parsed.data.title}`
    );
    revalidatePath("/");
    revalidatePath("/dokumentasi");
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Update doc error:", err);
    return NextResponse.json({ error: "Gagal memperbarui dokumentasi." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "ID dokumentasi tidak valid." }, { status: 400 });
  }

  const db = getDb();
  const row = db.prepare("SELECT title FROM documentation WHERE id = ?").get(id) as
    | { title: string }
    | undefined;
  if (!row) {
    return NextResponse.json({ error: "Dokumentasi tidak ditemukan." }, { status: 404 });
  }

  db.prepare("DELETE FROM documentation WHERE id = ?").run(id);
  logActivity(
    { id: auth.admin.id, name: auth.admin.name },
    "DELETE",
    "Dokumentasi",
    `Menghapus dokumentasi: ${row.title}`
  );
  revalidatePath("/");
  revalidatePath("/dokumentasi");
  return NextResponse.json({ ok: true });
}
