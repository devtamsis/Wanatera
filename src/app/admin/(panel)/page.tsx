import React from "react";
import { getDashboardOverview } from "@/lib/content";
import { OverviewClient } from "@/components/admin/OverviewClient";

export const dynamic = "force-dynamic";

export default function AdminOverviewPage() {
  const data = getDashboardOverview();
  return <OverviewClient data={data} />;
}
