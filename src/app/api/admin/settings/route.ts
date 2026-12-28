import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import {
  getAboutContent,
  getContactSettings,
  getHomeContent,
  getSiteSettings,
} from "@/lib/content";
import { logActivity, setSettingJson } from "@/lib/db";
import { siteSettingsSchema } from "@/lib/validators";
import { isSafeUrl } from "@/lib/media";

function sanitizeUrlsDeep<T>(obj: T): T {
  if (typeof obj === "string") return obj;
  if (Array.isArray(obj)) return obj.map((item) => sanitizeUrlsDeep(item)) as unknown as T;
  if (obj && typeof obj === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj)) {
      if (
        typeof v === "string" &&
        (k.includes("url") || k.includes("image") || k.includes("href") || k.includes("diagram"))
      ) {
        out[k] = v === "" || v === "#" || isSafeUrl(v) ? v.trim() : "";
      } else {
        out[k] = sanitizeUrlsDeep(v);
      }
    }
    return out as T;
  }
  return obj;
}

export async function GET(req: Request) {
  const auth = await requireAdminApi(["super_admin", "editor", "viewer"]);
  if ("error" in auth) return auth.error;

  const section = new URL(req.url).searchParams.get("section");
  if (section === "site") return NextResponse.json(await getSiteSettings());
  if (section === "home") return NextResponse.json(await getHomeContent());
  if (section === "about") return NextResponse.json(await getAboutContent());
  if (section === "contact") return NextResponse.json(await getContactSettings());

  const [site, home, about, contact] = await Promise.all([
    getSiteSettings(),
    getHomeContent(),
    getAboutContent(),
    getContactSettings(),
  ]);
  return NextResponse.json({ site, home, about, contact });
}

export async function PUT(req: Request) {
  try {
    const body = (await req.json()) as { section?: string; data?: unknown };
    const section = body.section;
    if (!section || !["site", "home", "about", "contact"].includes(section)) {
      return NextResponse.json({ error: "Bagian pengaturan tidak valid." }, { status: 400 });
    }

    const allowedRoles =
      section === "site" ? (["super_admin"] as const) : (["super_admin", "editor"] as const);
    const auth = await requireAdminApi([...allowedRoles]);
    if ("error" in auth) return auth.error;

    if (section === "site") {
      const parsed = siteSettingsSchema.safeParse(body.data);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Data pengaturan website tidak valid." },
          { status: 400 }
        );
      }
      await setSettingJson("site", parsed.data);
    } else if (section === "home") {
      const current = await getHomeContent();
      const merged = { ...current, ...sanitizeUrlsDeep(body.data as Record<string, unknown>) };
      await setSettingJson("home", merged);
    } else if (section === "about") {
      const current = await getAboutContent();
      const merged = { ...current, ...sanitizeUrlsDeep(body.data as Record<string, unknown>) };
      await setSettingJson("about", merged);
    } else if (section === "contact") {
      const current = await getContactSettings();
      const merged = { ...current, ...sanitizeUrlsDeep(body.data as Record<string, unknown>) };
      await setSettingJson("contact", merged);
    }

    await logActivity(
      { id: auth.admin.id, name: auth.admin.name },
      "UPDATE",
      `Settings:${section}`,
      `Memperbarui konten ${section}`
    );
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Settings update error:", err);
    return NextResponse.json({ error: "Gagal menyimpan pengaturan." }, { status: 500 });
  }
}
