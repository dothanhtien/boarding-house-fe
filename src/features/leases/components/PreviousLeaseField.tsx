"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { useFormatDate } from "@/hooks/useFormatDate";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import {
  roomLeasesParams,
  useLease,
  useLeases,
} from "@/features/leases/queries";
import type { LeaseTermsFormValues } from "@/features/leases/schemas";
import { formatLeaseTerm } from "@/features/leases/utils";

interface PreviousLeaseFieldProps {
  roomId: string;
  excludeLeaseId?: string;
}

export const PreviousLeaseField: React.FC<PreviousLeaseFieldProps> = ({
  roomId,
  excludeLeaseId,
}) => {
  const t = useTranslations();
  const formatDate = useFormatDate();
  const {
    control,
    formState: { errors },
  } = useFormContext<LeaseTermsFormValues>();
  const previousLeaseId = useWatch({ control, name: "previousLeaseId" });
  const { data, isLoading } = useLeases(roomLeasesParams(roomId), {
    enabled: !!roomId,
  });
  const leases = (data?.items ?? []).filter(
    (lease) => lease.id !== excludeLeaseId,
  );

  const isSelectedMissing =
    !!data &&
    !!previousLeaseId &&
    !leases.some((lease) => lease.id === previousLeaseId);
  const { data: selectedLease } = useLease(previousLeaseId, {
    enabled: isSelectedMissing,
  });
  if (isSelectedMissing && selectedLease?.id === previousLeaseId) {
    leases.push(selectedLease);
  }

  const options = leases.map((lease) => ({
    value: lease.id,
    label: `${lease.leaseCode} · ${formatLeaseTerm(lease, t, formatDate)} · ${t(`leases.status.${lease.status}`)}`,
  }));

  const placeholder = !roomId
    ? t("leases.form.selectRoomFirst")
    : isLoading
      ? t("leases.form.loadingLeases")
      : options.length === 0
        ? t("leases.form.noOtherLeases")
        : t("leases.form.noPreviousLease");

  return (
    <div>
      <Label htmlFor="previousLeaseId">{t("leases.previousLease")}</Label>
      <Controller
        name="previousLeaseId"
        control={control}
        render={({ field }) => (
          <Select
            id="previousLeaseId"
            options={options}
            placeholder={placeholder}
            value={field.value}
            error={!!errors.previousLeaseId}
            onChange={field.onChange}
          />
        )}
      />
      <p
        className={`mt-1.5 text-xs ${errors.previousLeaseId ? "text-error-500" : "text-gray-500 dark:text-gray-400"}`}
      >
        {errors.previousLeaseId?.message ?? t("leases.form.previousLeaseHint")}
      </p>
    </div>
  );
};
