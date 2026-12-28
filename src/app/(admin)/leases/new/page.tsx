import { pageMetadata } from "@/i18n/pageMetadata";
import { CreateLeaseView } from "@/features/leases/components/CreateLeaseView";

export const generateMetadata = () => pageMetadata("newLease");

export default async function CreateLease({
  searchParams,
}: {
  searchParams: Promise<{ roomId?: string | string[] }>;
}) {
  const { roomId } = await searchParams;

  return (
    <CreateLeaseView
      initialRoomId={typeof roomId === "string" ? roomId : undefined}
    />
  );
}
