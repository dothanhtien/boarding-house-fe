import { pageMetadata } from "@/i18n/pageMetadata";
import { TenantDetailView } from "@/features/tenants/components/TenantDetailView";

export const generateMetadata = () => pageMetadata("tenantDetail");

export default async function TenantDetail({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;

  return <TenantDetailView userId={userId} />;
}
