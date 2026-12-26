import { pageMetadata } from "@/i18n/pageMetadata";
import { RoomsView } from "@/features/rooms/components/RoomsView";

export const generateMetadata = () => pageMetadata("rooms");

export default function Rooms() {
  return <RoomsView />;
}
