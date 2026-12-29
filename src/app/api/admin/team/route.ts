import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { getTeamMembers } from "@/lib/content";
import { dbRun, logActivity } from "@/lib/db";
import { syncBilingualPair } from "@/lib/translate";
import { teamMemberSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAdminApi(["super_admin", "editor", "viewer"]);
  if ("error" in auth) return auth.error;
  return NextResponse.json({ items: await getTeamMembers() });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  const body = await req.json();
  const parsed = teamMemberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data pengurus tidak valid." },
      { status: 400 }
    );
  }

  const [roleSync, divSync, bioSync] = await Promise.all([
    syncBilingualPair({ idValue: parsed.data.role, enValue: parsed.data.role_en || "" }),
    syncBilingualPair({ idValue: parsed.data.division, enValue: parsed.data.division_en || "" }),
    syncBilingualPair({ idValue: parsed.data.bio, enValue: parsed.data.bio_en || "" }),
  ]);

  const result = await dbRun(
    `INSERT INTO team_members (name, role, role_en, division, division_en, bio, bio_en, photo_url, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
    ]
  );

  await logActivity(
    { id: auth.admin.id, name: auth.admin.name },
    "CREATE",
    "Pengurus",
    `Menambah pengurus: ${parsed.data.name}`
  );
  revalidatePath("/tentang");
  return NextResponse.json(
    { ok: true, id: result.lastInsertRowid, translationOk: roleSync.ok && divSync.ok && bioSync.ok },
    { status: 201 }
  );
}
