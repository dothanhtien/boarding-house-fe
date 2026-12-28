import { pageMetadata } from "@/i18n/pageMetadata";
import { OrganizationEditView } from "@/features/organizations/components/OrganizationEditView";

export const generateMetadata = () => pageMetadata("organizationDetail");

export default async function EditOrganization({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <OrganizationEditView organizationId={id} />;
}
