import type { Metadata } from "next";
import { CreateRoomView } from "@/features/rooms/components/CreateRoomView";

export const metadata: Metadata = {
  title: "Add Room | Boarding House",
  description: "Add a new room to a property in the Boarding House system",
};

export default async function CreateRoom({
  searchParams,
}: {
  searchParams: Promise<{ propertyId?: string | string[] }>;
}) {
  const { propertyId } = await searchParams;

  const initialPropertyId = typeof propertyId === "string" ? propertyId : "";

  return <CreateRoomView initialPropertyId={initialPropertyId} />;
}
