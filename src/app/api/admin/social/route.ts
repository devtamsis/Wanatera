import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { getSocialLinks } from "@/lib/content";
import { dbRun, logActivity } from "@/lib/db";
import { socialLinkSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAdminApi(["super_admin", "editor", "viewer"]);
  if ("error" in auth) return auth.error;
  return NextResponse.json({ items: await getSocialLinks(false) });
}

export async function PUT(req: Request) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = socialLinkSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data sosial media tidak valid." },
        { status: 400 }
      );
    }

    for (const item of parsed.data.items) {
      await dbRun(
        `INSERT INTO social_links (platform, label, handle, url, description, is_active, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(platform) DO UPDATE SET
           label = excluded.label,
           handle = excluded.handle,
           url = excluded.url,
           description = excluded.description,
           is_active = excluded.is_active,
           sort_order = excluded.sort_order`,
        [
          item.platform.toLowerCase(),
          item.label,
          item.handle,
          item.url || "",
          item.description || "",
          item.is_active ? 1 : 0,
          item.sort_order,
        ]
      );
    }

    await logActivity(
      { id: auth.admin.id, name: auth.admin.name },
      "UPDATE",
      "Sosial Media",
      "Memperbarui tautan sosial media resmi"
    );
    revalidatePath("/", "layout");
    revalidatePath("/sosial-media");
    return NextResponse.json({ ok: true, items: await getSocialLinks(false) });
  } catch (err) {
    console.error("Social update error:", err);
    return NextResponse.json({ error: "Gagal menyimpan sosial media." }, { status: 500 });
  }
}
