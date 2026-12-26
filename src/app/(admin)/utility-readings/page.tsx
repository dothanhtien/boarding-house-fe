import { pageMetadata } from "@/i18n/pageMetadata";
import { UtilityReadingsView } from "@/features/utility-readings/components/UtilityReadingsView";
import { isMonthValue } from "@/utils/month";

export const generateMetadata = () => pageMetadata("utilityReadings");

export default async function UtilityReadings({
  searchParams,
}: {
  searchParams: Promise<{
    propertyId?: string | string[];
    month?: string | string[];
  }>;
}) {
  const { propertyId, month } = await searchParams;

  return (
    <UtilityReadingsView
      initialPropertyId={
        typeof propertyId === "string" ? propertyId : undefined
      }
      initialMonth={isMonthValue(month) ? month : undefined}
    />
  );
}
