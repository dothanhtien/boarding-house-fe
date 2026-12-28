import { pageMetadata } from "@/i18n/pageMetadata";
import { PropertiesView } from "@/features/properties/components/PropertiesView";

export const generateMetadata = () => pageMetadata("properties");

export default function Properties() {
  return <PropertiesView />;
}
