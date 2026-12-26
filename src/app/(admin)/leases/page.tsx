import { pageMetadata } from "@/i18n/pageMetadata";
import { LeasesView } from "@/features/leases/components/LeasesView";

export const generateMetadata = () => pageMetadata("leases");

export default function Leases() {
  return <LeasesView />;
}
