import { pageMetadata } from "@/i18n/pageMetadata";
import { UtilityReadingsView } from "@/features/utility-readings/components/UtilityReadingsView";

export const generateMetadata = () => pageMetadata("utilityReadings");

export default function UtilityReadings() {
  return <UtilityReadingsView />;
}
