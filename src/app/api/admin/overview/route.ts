import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { getDashboardOverview } from "@/lib/content";

export async function GET() {
  const auth = await requireAdminApi(["super_admin", "editor", "viewer"]);
  if ("error" in auth) return auth.error;
  const data = await getDashboardOverview();
  return NextResponse.json(data);
}
