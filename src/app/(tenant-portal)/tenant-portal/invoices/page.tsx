import { MyInvoicesView } from "@/features/tenant-portal/components/MyInvoicesView";
import { pageMetadata } from "@/i18n/pageMetadata";

export const generateMetadata = () => pageMetadata("tenantPortalInvoices");

export default function Page() {
  return <MyInvoicesView />;
}
