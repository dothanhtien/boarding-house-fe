import { MyPaymentsView } from "@/features/tenant-portal/components/MyPaymentsView";
import { pageMetadata } from "@/i18n/pageMetadata";

export const generateMetadata = () => pageMetadata("tenantPortalPayments");

export default function Page() {
  return <MyPaymentsView />;
}
