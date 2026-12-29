import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { getPolicies } from "@/lib/content";
import { dbRun, logActivity } from "@/lib/db";
import { syncBilingualPair } from "@/lib/translate";
import { policySchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAdminApi(["super_admin", "editor", "viewer"]);
  if ("error" in auth) return auth.error;
  return NextResponse.json({ items: await getPolicies(false) });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = policySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data kebijakan tidak valid." },
        { status: 400 }
      );
    }

    const [titleSync, catSync, descSync] = await Promise.all([
      syncBilingualPair({ idValue: parsed.data.title, enValue: parsed.data.title_en || "" }),
      syncBilingualPair({ idValue: parsed.data.category, enValue: parsed.data.category_en || "" }),
      syncBilingualPair({
        idValue: parsed.data.description,
        enValue: parsed.data.description_en || "",
      }),
    ]);

    const result = await dbRun(
      `INSERT INTO policies
        (title, title_en, category, category_en, description, description_en, published_date, document_url, document_name, status, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
      ]
    );

    await logActivity(
      { id: auth.admin.id, name: auth.admin.name },
      "CREATE",
      "Kebijakan",
      `Menambah kebijakan: ${titleSync.id} (ID & EN)`
    );
    revalidatePath("/kebijakan");
    return NextResponse.json(
      {
        ok: true,
        id: result.lastInsertRowid,
        translationOk: titleSync.ok && catSync.ok && descSync.ok,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create policy error:", err);
    return NextResponse.json({ error: "Gagal menambah kebijakan." }, { status: 500 });
  }
}
