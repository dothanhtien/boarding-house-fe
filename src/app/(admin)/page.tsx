import type { Metadata } from "next";
import { DashboardView } from "@/features/dashboard/components/DashboardView";

export const metadata: Metadata = {
  title: "Dashboard | Boarding House",
  description: "Overview dashboard for the Boarding House system",
};

export default function Dashboard() {
  return <DashboardView />;
}
