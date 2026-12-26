import { pageMetadata } from "@/i18n/pageMetadata";
import { UsersView } from "@/features/users/components/UsersView";

export const generateMetadata = () => pageMetadata("users");

export default function Users() {
  return <UsersView />;
}
