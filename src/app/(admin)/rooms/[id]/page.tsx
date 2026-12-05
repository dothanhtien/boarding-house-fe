import type { Metadata } from "next";
import { RoomDetailView } from "@/features/rooms/components/RoomDetailView";

export const metadata: Metadata = {
  title: "Room Details | Boarding House",
  description: "Room details page in the Boarding House system",
};

export default async function RoomDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <RoomDetailView roomId={id} />;
}
