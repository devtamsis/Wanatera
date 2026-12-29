import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth";
import { translateBatch } from "@/lib/translate";

const translateRequestSchema = z.object({
  from: z.enum(["id", "en"]),
  to: z.enum(["id", "en"]),
  texts: z.array(z.string().max(15000)).min(1).max(60),
});

export async function POST(req: Request) {
  const auth = await requireAdminApi(["super_admin", "editor"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = translateRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Permintaan terjemahan tidak valid." },
        { status: 400 }
      );
    }

    const { from, to, texts } = parsed.data;
    if (from === to) {
      return NextResponse.json({ texts, allOk: true });
    }

    const result = await translateBatch(texts, `${from}|${to}` as "id|en" | "en|id");
    return NextResponse.json(result);
  } catch (err) {
    console.error("Translate API error:", err);
    return NextResponse.json({ error: "Gagal menerjemahkan teks." }, { status: 500 });
  }
}
