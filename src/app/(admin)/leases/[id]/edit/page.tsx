import { pageMetadata } from "@/i18n/pageMetadata";
import { EditLeaseView } from "@/features/leases/components/EditLeaseView";

export const generateMetadata = () => pageMetadata("editLease");

export default async function EditLease({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <EditLeaseView leaseId={id} />;
}
