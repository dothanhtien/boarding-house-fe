import { pageMetadata } from "@/i18n/pageMetadata";
import { EditLeaseView } from "@/features/leases/components/EditLeaseView";
import { parseLeaseOrigin } from "@/features/leases/utils";

export const generateMetadata = () => pageMetadata("editLease");

export default async function EditLease({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ origin?: string | string[] }>;
}) {
  const { id } = await params;
  const { origin } = await searchParams;

  return <EditLeaseView leaseId={id} origin={parseLeaseOrigin(origin)} />;
}
