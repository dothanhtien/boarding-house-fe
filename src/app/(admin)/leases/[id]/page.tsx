import { pageMetadata } from "@/i18n/pageMetadata";
import { LeaseDetailView } from "@/features/leases/components/LeaseDetailView";

export const generateMetadata = () => pageMetadata("leaseDetail");

export default async function LeaseDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <LeaseDetailView leaseId={id} />;
}
