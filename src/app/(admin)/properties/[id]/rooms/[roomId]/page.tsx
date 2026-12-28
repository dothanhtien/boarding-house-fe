import { pageMetadata } from "@/i18n/pageMetadata";
import { RoomDetailView } from "@/features/rooms/components/RoomDetailView";

export const generateMetadata = () => pageMetadata("roomDetail");

export default async function RoomDetail({
  params,
}: {
  params: Promise<{ id: string; roomId: string }>;
}) {
  const { id, roomId } = await params;

  return <RoomDetailView propertyId={id} roomId={roomId} />;
}
