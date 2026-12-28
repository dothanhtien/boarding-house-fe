import { pageMetadata } from "@/i18n/pageMetadata";
import { PropertyDetailView } from "@/features/properties/components/PropertyDetailView";

export const generateMetadata = () => pageMetadata("propertyDetail");

export default async function PropertyDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <PropertyDetailView propertyId={id} />;
}
