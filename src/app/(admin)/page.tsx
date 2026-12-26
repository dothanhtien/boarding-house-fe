import { pageMetadata } from "@/i18n/pageMetadata";
import { DashboardView } from "@/features/dashboard/components/DashboardView";

export const generateMetadata = () => pageMetadata("dashboard");

export default function Dashboard() {
  return <DashboardView />;
}
