import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { getTeamMembers } from "@/lib/content";
import { getDb, logActivity } from "@/lib/db";
import { teamMemberSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAdminApi(["super_admin", "editor", "viewer"]);
  if ("error" in auth) return auth.error;
  return NextResponse.json({ items: getTeamMembers() });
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

  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO team_members (name, role, division, bio, photo_url, sort_order)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      parsed.data.name,
      parsed.data.role,
      parsed.data.division,
      parsed.data.bio,
      parsed.data.photo_url || "",
      parsed.data.sort_order ?? 0
    );

  logActivity(
    { id: auth.admin.id, name: auth.admin.name },
    "CREATE",
    "Pengurus",
    `Menambah pengurus: ${parsed.data.name}`
  );
  revalidatePath("/tentang");
  return NextResponse.json({ ok: true, id: Number(result.lastInsertRowid) }, { status: 201 });
}
