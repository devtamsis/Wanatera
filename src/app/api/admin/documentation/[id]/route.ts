import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { dbGet, dbRun, logActivity } from "@/lib/db";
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

    const info = await dbRun(
      `UPDATE documentation
       SET title = ?, category = ?, description = ?, media_type = ?, source_type = ?,
           media_url = ?, thumbnail_url = ?, event_date = ?, location = ?, sort_order = ?,
           updated_at = ?
       WHERE id = ?`,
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
        new Date().toISOString(),
        id,
      ]
    );

    if (info.changes === 0) {
      return NextResponse.json({ error: "Dokumentasi tidak ditemukan." }, { status: 404 });
    }

    await logActivity(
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

  const row = await dbGet<{ title: string }>("SELECT title FROM documentation WHERE id = ?", [id]);
  if (!row) {
    return NextResponse.json({ error: "Dokumentasi tidak ditemukan." }, { status: 404 });
  }

  await dbRun("DELETE FROM documentation WHERE id = ?", [id]);
  await logActivity(
    { id: auth.admin.id, name: auth.admin.name },
    "DELETE",
    "Dokumentasi",
    `Menghapus dokumentasi: ${row.title}`
  );
  revalidatePath("/");
  revalidatePath("/dokumentasi");
  return NextResponse.json({ ok: true });
}
