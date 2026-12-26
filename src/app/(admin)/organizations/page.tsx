import { pageMetadata } from "@/i18n/pageMetadata";
import { OrganizationsView } from "@/features/organizations/components/OrganizationsView";

export const generateMetadata = () => pageMetadata("organizations");

export default function Organizations() {
  return <OrganizationsView />;
}
