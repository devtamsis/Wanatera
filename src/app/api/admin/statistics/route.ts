import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { getStatistics } from "@/lib/content";
import { dbGet, dbRun, logActivity } from "@/lib/db";
import { syncBilingualPair } from "@/lib/translate";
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

    let translationOk = true;
    for (const item of parsed.data.items) {
      const old = await dbGet<{
        label: string;
        label_en: string;
        description: string;
        description_en: string;
      }>("SELECT label, label_en, description, description_en FROM statistics WHERE id = ?", [
        item.id,
      ]);

      const labelSync = await syncBilingualPair({
        idValue: item.label,
        enValue: item.label_en || "",
        oldIdValue: old?.label,
        oldEnValue: old?.label_en,
      });
      const descSync = await syncBilingualPair({
        idValue: item.description || "",
        enValue: item.description_en || "",
        oldIdValue: old?.description,
        oldEnValue: old?.description_en,
      });
      if (!labelSync.ok || !descSync.ok) translationOk = false;

      await dbRun(
        `UPDATE statistics
         SET label = ?, label_en = ?, value = ?, start_value = ?, suffix = ?, description = ?, description_en = ?
         WHERE id = ?`,
        [
          labelSync.id,
          labelSync.en,
          item.value,
          item.start_value,
          item.suffix,
          descSync.id,
          descSync.en,
          item.id,
        ]
      );
    }

    await logActivity(
      { id: auth.admin.id, name: auth.admin.name },
      "UPDATE",
      "Statistik",
      "Memperbarui angka dan teks statistik publik (ID & EN)"
    );
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, translationOk, items: await getStatistics() });
  } catch (err) {
    console.error("Stats update error:", err);
    return NextResponse.json({ error: "Gagal menyimpan statistik." }, { status: 500 });
  }
}
