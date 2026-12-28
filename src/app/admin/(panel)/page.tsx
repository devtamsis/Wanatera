import React from "react";
import { getDashboardOverview } from "@/lib/content";
import { OverviewClient } from "@/components/admin/OverviewClient";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const data = await getDashboardOverview();
  return <OverviewClient data={data} />;
}
