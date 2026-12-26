import { pageMetadata } from "@/i18n/pageMetadata";
import { CreateRoomView } from "@/features/rooms/components/CreateRoomView";
import { RoomOrigin } from "@/features/rooms/constants";

export const generateMetadata = () => pageMetadata("newRoom");

export default async function CreatePropertyRoom({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <CreateRoomView initialPropertyId={id} origin={RoomOrigin.Property} />;
}
