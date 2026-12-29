import { NextResponse } from "next/server";
import { fetchGDriveImageBytes, isValidGDriveId } from "@/lib/gdrive";

export async function GET(req: Request) {
  const id = (new URL(req.url).searchParams.get("id") || "").trim();
  if (!isValidGDriveId(id)) {
    return NextResponse.json({ error: "Invalid Google Drive file ID." }, { status: 400 });
  }

  const res = await fetchGDriveImageBytes(id);
  if (!res.ok || !res.bytes) {
    const status = res.reason === "not_found" ? 404 : res.reason === "private" ? 403 : 502;
    return NextResponse.json({ error: "Google Drive image unavailable." }, { status });
  }

  return new NextResponse(res.bytes, {
    status: 200,
    headers: {
      "Content-Type": res.contentType || "image/jpeg",
      "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
