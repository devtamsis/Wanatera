import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { getStatistics } from "@/lib/content";
import { dbRun, logActivity } from "@/lib/db";
import { statisticUpdateSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAdminApi(["super_admin", "editor", "viewer"]);
  if ("error" in auth) return auth.error;
  return NextResponse.json({ items: await getStatistics() });
}

export async function PUT(req: Request) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = statisticUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data statistik tidak valid." },
        { status: 400 }
      );
    }

    for (const item of parsed.data.items) {
      await dbRun(
        `UPDATE statistics
         SET label = ?, value = ?, start_value = ?, suffix = ?, description = ?
         WHERE id = ?`,
        [item.label, item.value, item.start_value, item.suffix, item.description || "", item.id]
      );
    }

    await logActivity(
      { id: auth.admin.id, name: auth.admin.name },
      "UPDATE",
      "Statistik",
      "Memperbarui angka statistik publik"
    );
    revalidatePath("/");
    return NextResponse.json({ ok: true, items: await getStatistics() });
  } catch (err) {
    console.error("Stats update error:", err);
    return NextResponse.json({ error: "Gagal menyimpan statistik." }, { status: 500 });
  }
}
