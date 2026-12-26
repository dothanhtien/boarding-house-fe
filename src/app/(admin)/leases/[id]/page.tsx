import { pageMetadata } from "@/i18n/pageMetadata";
import { LeaseDetailView } from "@/features/leases/components/LeaseDetailView";
import { parseLeaseOrigin } from "@/features/leases/utils";

export const generateMetadata = () => pageMetadata("leaseDetail");

export default async function LeaseDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ origin?: string | string[] }>;
}) {
  const { id } = await params;
  const { origin } = await searchParams;

  return <LeaseDetailView leaseId={id} origin={parseLeaseOrigin(origin)} />;
}
