import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { dbGet, dbRun, logActivity } from "@/lib/db";
import { syncBilingualPair } from "@/lib/translate";
import { policySchema } from "@/lib/validators";

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "ID kebijakan tidak valid." }, { status: 400 });
  }

  try {
    const body = await req.json();
    const parsed = policySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data kebijakan tidak valid." },
        { status: 400 }
      );
    }

    const old = await dbGet<{
      title: string;
      title_en: string;
      category: string;
      category_en: string;
      description: string;
      description_en: string;
    }>(
      "SELECT title, title_en, category, category_en, description, description_en FROM policies WHERE id = ?",
      [id]
    );
    if (!old) {
      return NextResponse.json({ error: "Kebijakan tidak ditemukan." }, { status: 404 });
    }

    const [titleSync, catSync, descSync] = await Promise.all([
      syncBilingualPair({
        idValue: parsed.data.title,
        enValue: parsed.data.title_en || "",
        oldIdValue: old.title,
        oldEnValue: old.title_en,
      }),
      syncBilingualPair({
        idValue: parsed.data.category,
        enValue: parsed.data.category_en || "",
        oldIdValue: old.category,
        oldEnValue: old.category_en,
      }),
      syncBilingualPair({
        idValue: parsed.data.description,
        enValue: parsed.data.description_en || "",
        oldIdValue: old.description,
        oldEnValue: old.description_en,
      }),
    ]);

    await dbRun(
      `UPDATE policies
       SET title = ?, title_en = ?, category = ?, category_en = ?, description = ?, description_en = ?,
           published_date = ?, document_url = ?, document_name = ?, status = ?, sort_order = ?, updated_at = ?
       WHERE id = ?`,
      [
        titleSync.id,
        titleSync.en,
        catSync.id,
        catSync.en,
        descSync.id,
        descSync.en,
        parsed.data.published_date,
        parsed.data.document_url || "",
        parsed.data.document_name || "",
        parsed.data.status,
        parsed.data.sort_order ?? 0,
        new Date().toISOString(),
        id,
      ]
    );

    await logActivity(
      { id: auth.admin.id, name: auth.admin.name },
      "UPDATE",
      "Kebijakan",
      `Memperbarui kebijakan: ${titleSync.id} (ID & EN)`
    );
    revalidatePath("/kebijakan");
    return NextResponse.json({
      ok: true,
      translationOk: titleSync.ok && catSync.ok && descSync.ok,
    });
  } catch (err) {
    console.error("Update policy error:", err);
    return NextResponse.json({ error: "Gagal memperbarui kebijakan." }, { status: 500 });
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
    return NextResponse.json({ error: "ID kebijakan tidak valid." }, { status: 400 });
  }

  const row = await dbGet<{ title: string }>("SELECT title FROM policies WHERE id = ?", [id]);
  if (!row) {
    return NextResponse.json({ error: "Kebijakan tidak ditemukan." }, { status: 404 });
  }

  await dbRun("DELETE FROM policies WHERE id = ?", [id]);
  await logActivity(
    { id: auth.admin.id, name: auth.admin.name },
    "DELETE",
    "Kebijakan",
    `Menghapus kebijakan: ${row.title}`
  );
  revalidatePath("/kebijakan");
  return NextResponse.json({ ok: true });
}
