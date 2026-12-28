import { MyOverviewView } from "@/features/tenant-portal/components/MyOverviewView";
import { pageMetadata } from "@/i18n/pageMetadata";

export const generateMetadata = () => pageMetadata("tenantPortalOverview");

export default function Page() {
  return <MyOverviewView />;
}
