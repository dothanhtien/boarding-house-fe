import { pageMetadata } from "@/i18n/pageMetadata";
import { TenantsView } from "@/features/tenants/components/TenantsView";

export const generateMetadata = () => pageMetadata("tenants");

export default function Tenants() {
  return <TenantsView />;
}
