import React from "react";
import { useTranslations } from "next-intl";
import { useFormatDate } from "@/hooks/useFormatDate";
import { InfoItem } from "@/features/tenant-portal/components/ui/InfoItem";
import type { TenantProfile } from "@/features/tenant-profiles/types";
import { DateStyle } from "@/utils/date";

interface TenantProfileDetailsProps {
  profile: TenantProfile;
}

export const TenantProfileDetails: React.FC<TenantProfileDetailsProps> = ({
  profile,
}) => {
  const t = useTranslations("tenantProfiles");
  const formatDate = useFormatDate();
  const date = (value: string | null) => formatDate(value, DateStyle.Date);

  return (
    <div className="space-y-5">
      <div>
        <h3 className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
          {t("sections.identity")}
        </h3>
        <dl className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-3">
          <InfoItem label={t("labels.identityType")}>
            {profile.identityType
              ? t(`identityType.${profile.identityType}`)
              : "—"}
          </InfoItem>
          <InfoItem label={t("labels.identityNumber")}>
            {profile.identityNumber ?? "—"}
          </InfoItem>
          <InfoItem label={t("labels.identityIssuedPlace")}>
            {profile.identityIssuedPlace ?? "—"}
          </InfoItem>
          <InfoItem label={t("labels.identityIssuedDate")}>
            {date(profile.identityIssuedDate)}
          </InfoItem>
          <InfoItem label={t("labels.identityExpiryDate")}>
            {date(profile.identityExpiryDate)}
          </InfoItem>
        </dl>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
          {t("sections.personal")}
        </h3>
        <dl className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-3">
          <InfoItem label={t("labels.dateOfBirth")}>
            {date(profile.dateOfBirth)}
          </InfoItem>
          <InfoItem label={t("labels.gender")}>
            {profile.gender ? t(`gender.${profile.gender}`) : "—"}
          </InfoItem>
          <InfoItem label={t("labels.permanentAddress")}>
            {profile.permanentAddress ?? "—"}
          </InfoItem>
        </dl>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
          {t("sections.emergencyContact")}
        </h3>
        <dl className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-3">
          <InfoItem label={t("labels.emergencyContactName")}>
            {profile.emergencyContactName ?? "—"}
          </InfoItem>
          <InfoItem label={t("labels.emergencyContactPhone")}>
            {profile.emergencyContactPhone ?? "—"}
          </InfoItem>
        </dl>
      </div>
    </div>
  );
};
