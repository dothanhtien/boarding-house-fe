import { pageMetadata } from "@/i18n/pageMetadata";
import { EditRoomView } from "@/features/rooms/components/EditRoomView";

export const generateMetadata = () => pageMetadata("editRoom");

export default async function EditRoom({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <EditRoomView roomId={id} />;
}
