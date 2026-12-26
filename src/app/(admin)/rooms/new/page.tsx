import { pageMetadata } from "@/i18n/pageMetadata";
import { CreateRoomView } from "@/features/rooms/components/CreateRoomView";

export const generateMetadata = () => pageMetadata("newRoom");

export default async function CreateRoom({
  searchParams,
}: {
  searchParams: Promise<{ propertyId?: string | string[] }>;
}) {
  const { propertyId } = await searchParams;

  const initialPropertyId = typeof propertyId === "string" ? propertyId : "";

  return <CreateRoomView initialPropertyId={initialPropertyId} />;
}
