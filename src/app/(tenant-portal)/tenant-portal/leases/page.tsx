import { MyLeasesView } from "@/features/tenant-portal/components/MyLeasesView";
import { pageMetadata } from "@/i18n/pageMetadata";

export const generateMetadata = () => pageMetadata("tenantPortalLeases");

export default function Page() {
  return <MyLeasesView />;
}
