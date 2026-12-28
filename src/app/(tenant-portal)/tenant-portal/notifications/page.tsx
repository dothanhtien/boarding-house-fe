import { NotificationsView } from "@/features/notifications/components/NotificationsView";
import { pageMetadata } from "@/i18n/pageMetadata";

export const generateMetadata = () => pageMetadata("tenantPortalNotifications");

export default function Page() {
  return <NotificationsView />;
}
