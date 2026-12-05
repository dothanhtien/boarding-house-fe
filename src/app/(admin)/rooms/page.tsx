import type { Metadata } from "next";
import { RoomsView } from "@/features/rooms/components/RoomsView";

export const metadata: Metadata = {
  title: "Rooms | Boarding House",
  description: "Room management page in the Boarding House system",
};

export default function Rooms() {
  return <RoomsView />;
}
