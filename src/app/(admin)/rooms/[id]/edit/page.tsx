import type { Metadata } from "next";
import { EditRoomView } from "@/features/rooms/components/EditRoomView";

export const metadata: Metadata = {
  title: "Edit Room | Boarding House",
  description: "Edit a room in the Boarding House system",
};

export default async function EditRoom({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <EditRoomView roomId={id} />;
}
