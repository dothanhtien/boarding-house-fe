import { MyProfileView } from "@/features/tenant-portal/components/MyProfileView";
import { pageMetadata } from "@/i18n/pageMetadata";

export const generateMetadata = () => pageMetadata("tenantPortalProfile");

export default function Page() {
  return <MyProfileView />;
}
