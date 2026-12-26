"use client";

import React, { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SquarePen, Trash2 } from "lucide-react";
import { useFormatDate } from "@/hooks/useFormatDate";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { PageTitle } from "@/components/common/PageTitle";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { InfoItem } from "@/components/ui/info-item/InfoItem";
import {
  SkeletonInfoGrid,
  SkeletonRegion,
  SkeletonSummary,
} from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routeDefinition";
import { useProperty } from "@/features/properties/queries";
import {
  formatPropertyAddress,
  formatPropertyLateFee,
} from "@/features/properties/utils";
import { PropertyRoomsSection } from "@/features/rooms/components/PropertyRoomsSection";
import { UtilityServicesPanel } from "@/features/utility-services/components/UtilityServicesPanel";
import { ChevronLeftIcon } from "@/icons";
import { DeletePropertyDialog } from "./DeletePropertyDialog";
import { EditPropertyModal } from "./EditPropertyModal";
import { Card } from "@/components/ui/card";

interface PropertyDetailViewProps {
  propertyId: string;
}

export const PropertyDetailView: React.FC<PropertyDetailViewProps> = ({
  propertyId,
}) => {
  const t = useTranslations();
  const formatDate = useFormatDate();
  const locale = useLocale();
  const localizeApiError = useLocalizeApiError();
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { data: property, isLoading, error } = useProperty(propertyId);

  return (
    <div>
      <PageTitle
        title={property ? property.name : t("common.fields.property")}
      />

      <Link
        href={ROUTES.properties}
        className="mb-4 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
      >
        <ChevronLeftIcon className="h-5 w-5" />
        {t("properties.backToProperties")}
      </Link>

      <div className="space-y-6">
        <Card as="section">
          {isLoading && (
            <SkeletonRegion className="space-y-6">
              <SkeletonSummary showAmount={false} announce={false} />
              <SkeletonInfoGrid count={3} announce={false} />
            </SkeletonRegion>
          )}

          {error && !isLoading && (
            <p className="text-error-500 text-sm">
              {localizeApiError(error).message}
            </p>
          )}

          {property && (
            <div className="space-y-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                      {property.name}
                    </h4>
                    <Badge
                      size="sm"
                      color={property.isActive ? "success" : "error"}
                    >
                      {property.isActive
                        ? t("common.active")
                        : t("common.inactive")}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {formatPropertyAddress(property)}
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="w-full sm:w-auto"
                    startIcon={<SquarePen className="h-4 w-4" aria-hidden />}
                    onClick={() => setIsEditing(true)}
                  >
                    {t("common.actions.edit")}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="danger"
                    className="w-full sm:w-auto"
                    startIcon={<Trash2 className="h-4 w-4" aria-hidden />}
                    onClick={() => setIsDeleting(true)}
                  >
                    {t("common.actions.delete")}
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-7 xl:grid-cols-3">
                <InfoItem
                  label={t("billingSettings.defaultBillingDay")}
                  value={property.defaultBillingDay}
                />
                <InfoItem
                  label={t("billingSettings.lateFee")}
                  value={formatPropertyLateFee(property, t, locale)}
                />
                <InfoItem
                  label={t("properties.createdOn")}
                  value={formatDate(property.createdAt)}
                />
              </div>

              {property.description && (
                <InfoItem
                  label={t("common.fields.description")}
                  value={property.description}
                />
              )}
            </div>
          )}
        </Card>

        <Card as="section">
          <h4 className="mb-2 text-lg font-semibold text-gray-800 dark:text-white/90">
            {t("properties.utilityServices")}
          </h4>
          <UtilityServicesPanel propertyId={propertyId} />
        </Card>

        <Card as="section">
          <PropertyRoomsSection
            propertyId={propertyId}
            canAddRoom={!!property}
          />
        </Card>
      </div>

      {property && isEditing && (
        <EditPropertyModal
          property={property}
          isOpen
          onClose={() => setIsEditing(false)}
        />
      )}

      {property && isDeleting && (
        <DeletePropertyDialog
          property={property}
          onClose={() => setIsDeleting(false)}
          onDeleted={() => router.push(ROUTES.properties)}
        />
      )}
    </div>
  );
};
