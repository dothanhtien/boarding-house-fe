import { MyLeaseDetailView } from "@/features/tenant-portal/components/MyLeaseDetailView";
import { pageMetadata } from "@/i18n/pageMetadata";

export const generateMetadata = () => pageMetadata("tenantPortalLeaseDetail");

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <MyLeaseDetailView leaseId={id} />;
}
