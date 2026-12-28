import { usePropertyLookup } from "./queries";

// Going back can restore a property of another organization
export function usePropertyFilter(urlPropertyId: string) {
  const { data: properties = [], isSuccess, isLoading } = usePropertyLookup();
  const isUnknown =
    isSuccess && !properties.some((property) => property.id === urlPropertyId);

  return {
    properties,
    propertyId: isUnknown ? "" : urlPropertyId,
    isLoading,
  };
}
