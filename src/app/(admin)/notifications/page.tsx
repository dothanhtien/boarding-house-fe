import { NotificationsView } from "@/features/notifications/components/NotificationsView";
import { pageMetadata } from "@/i18n/pageMetadata";

export const generateMetadata = () => pageMetadata("notifications");

export default function Page() {
  return <NotificationsView />;
}
