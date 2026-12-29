import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { dbGet, dbRun, logActivity } from "@/lib/db";
import { syncBilingualPair } from "@/lib/translate";
import { teamMemberSchema } from "@/lib/validators";

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "ID pengurus tidak valid." }, { status: 400 });
  }

  const body = await req.json();
  const parsed = teamMemberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data pengurus tidak valid." },
      { status: 400 }
    );
  }

  const old = await dbGet<{
    role: string;
    role_en: string;
    division: string;
    division_en: string;
    bio: string;
    bio_en: string;
  }>("SELECT role, role_en, division, division_en, bio, bio_en FROM team_members WHERE id = ?", [id]);
  if (!old) {
    return NextResponse.json({ error: "Pengurus tidak ditemukan." }, { status: 404 });
  }

  const [roleSync, divSync, bioSync] = await Promise.all([
    syncBilingualPair({
      idValue: parsed.data.role,
      enValue: parsed.data.role_en || "",
      oldIdValue: old.role,
      oldEnValue: old.role_en,
    }),
    syncBilingualPair({
      idValue: parsed.data.division,
      enValue: parsed.data.division_en || "",
      oldIdValue: old.division,
      oldEnValue: old.division_en,
    }),
    syncBilingualPair({
      idValue: parsed.data.bio,
      enValue: parsed.data.bio_en || "",
      oldIdValue: old.bio,
      oldEnValue: old.bio_en,
    }),
  ]);

  await dbRun(
    `UPDATE team_members
     SET name = ?, role = ?, role_en = ?, division = ?, division_en = ?, bio = ?, bio_en = ?, photo_url = ?, sort_order = ?
     WHERE id = ?`,
    [
      parsed.data.name,
      roleSync.id,
      roleSync.en,
      divSync.id,
      divSync.en,
      bioSync.id,
      bioSync.en,
      parsed.data.photo_url || "",
      parsed.data.sort_order ?? 0,
      id,
    ]
  );

  await logActivity(
    { id: auth.admin.id, name: auth.admin.name },
    "UPDATE",
    "Pengurus",
    `Memperbarui pengurus: ${parsed.data.name} (ID & EN)`
  );
  revalidatePath("/tentang");
  return NextResponse.json({ ok: true, translationOk: roleSync.ok && divSync.ok && bioSync.ok });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "ID tidak valid." }, { status: 400 });
  }

  const row = await dbGet<{ name: string }>("SELECT name FROM team_members WHERE id = ?", [id]);
  if (!row) {
    return NextResponse.json({ error: "Pengurus tidak ditemukan." }, { status: 404 });
  }
  await dbRun("DELETE FROM team_members WHERE id = ?", [id]);
  await logActivity(
    { id: auth.admin.id, name: auth.admin.name },
    "DELETE",
    "Pengurus",
    `Menghapus pengurus: ${row.name}`
  );
  revalidatePath("/tentang");
  return NextResponse.json({ ok: true });
}
