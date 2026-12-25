"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import type { AppTranslator } from "@/i18n/translator";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { useLocalizedSchema } from "@/i18n/translator";
import Form from "@/components/form/Form";
import Button from "@/components/ui/button/Button";
import { InfoItem } from "@/components/ui/info-item/InfoItem";
import { ROUTES } from "@/config/routeDefinition";
import type { ApiError } from "@/lib/axios";
import { applyApiFormErrors } from "@/utils/formErrors";
import { formatCurrency } from "@/utils/currency";
import { toOptionalNumber } from "@/utils/forms";
import { LeaseUtilityServicesFields } from "@/features/lease-utility-services/components/LeaseUtilityServicesFields";
import { LeaseOrigin } from "@/features/leases/constants";
import { useCreateLease } from "@/features/leases/mutations";
import {
  buildCreateLeaseSchema,
  type CreateLeaseFormValues,
} from "@/features/leases/schemas";
import { usePropertyLookup } from "@/features/properties/queries";
import { useRoom } from "@/features/rooms/queries";
import type { Room } from "@/features/rooms/types";
import { LeaseRoomFields } from "./LeaseRoomFields";
import { LeaseTenantsFields } from "./LeaseTenantsFields";
import { LeaseTermsFields } from "./LeaseTermsFields";
import { PreviousLeaseField } from "./PreviousLeaseField";

interface CreateLeaseFormProps {
  initialRoom?: Room;
  onCancel: () => void;
}

const buildDefaultValues = (room?: Room): CreateLeaseFormValues => ({
  propertyId: room?.propertyId ?? "",
  roomId: room?.id ?? "",
  previousLeaseId: "",
  leaseCode: "",
  startDate: "",
  endDate: "",
  billingDay: "",
  monthlyRent: "",
  depositAmount: "",
  tenants: [],
  utilityServices: [],
});

const NESTED_FORM_FIELDS = [
  "tenants.*.joinedDate",
  "utilityServices.*",
  "utilityServices.*.serviceId",
  "utilityServices.*.unitPriceOverride",
  "utilityServices.*.quantity",
];

const priceHint = (
  t: AppTranslator,
  field: "monthlyRent" | "depositAmount",
  room?: Room,
) => {
  if (!room) return t(`leases.priceHint.${field}.noRoom`);
  const amount = room[field];
  return amount != null
    ? t(`leases.priceHint.${field}.listed`, { amount: formatCurrency(amount) })
    : t(`leases.priceHint.${field}.required`);
};

export const CreateLeaseForm: React.FC<CreateLeaseFormProps> = ({
  initialRoom,
  onCancel,
}) => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const schema = useLocalizedSchema(buildCreateLeaseSchema);
  const router = useRouter();
  const [generalError, setGeneralError] = useState<string | null>(null);
  const createLeaseMutation = useCreateLease();
  const isSubmitting =
    createLeaseMutation.isPending || createLeaseMutation.isSuccess;
  const form = useForm<CreateLeaseFormValues>({
    resolver: zodResolver(schema),
    defaultValues: buildDefaultValues(initialRoom),
    mode: "all",
  });

  const { data: properties = [] } = usePropertyLookup();
  const roomId = useWatch({ control: form.control, name: "roomId" });
  const { data: room } = useRoom(roomId, { enabled: !!roomId });
  const selectedRoom = room?.id === roomId ? room : undefined;

  const onSubmit = (values: CreateLeaseFormValues) => {
    if (isSubmitting) return;
    setGeneralError(null);

    let hasError = false;
    if (
      selectedRoom &&
      values.monthlyRent === "" &&
      selectedRoom.monthlyRent == null
    ) {
      form.setError("monthlyRent", {
        message: t("leases.form.rentMissing"),
      });
      hasError = true;
    }
    if (
      selectedRoom &&
      values.depositAmount === "" &&
      selectedRoom.depositAmount == null
    ) {
      form.setError("depositAmount", {
        message: t("leases.form.depositMissing"),
      });
      hasError = true;
    }
    const capacity = selectedRoom?.capacity;
    if (capacity != null && values.tenants.length > capacity) {
      form.setError("tenants", {
        message: t("leases.errors.roomCapacity", { capacity }),
      });
      hasError = true;
    }
    if (hasError) return;

    createLeaseMutation.mutate(
      {
        roomId: values.roomId,
        previousLeaseId: values.previousLeaseId || undefined,
        leaseCode: values.leaseCode.trim() || undefined,
        startDate: values.startDate,
        endDate: values.endDate || null,
        billingDay: toOptionalNumber(values.billingDay) ?? null,
        monthlyRent: toOptionalNumber(values.monthlyRent),
        depositAmount: toOptionalNumber(values.depositAmount),
        tenants: values.tenants.map((tenant) => ({
          userId: tenant.userId,
          isRepresentative: tenant.isRepresentative,
          joinedDate: tenant.joinedDate || null,
        })),
        utilityServices: values.utilityServices.map((service) => ({
          serviceId: service.serviceId,
          unitPriceOverride:
            toOptionalNumber(service.unitPriceOverride) ?? null,
          quantity: Number(service.quantity),
        })),
      },
      {
        onSuccess: (lease) => {
          toast.success(t("leases.created"));
          router.replace(
            ROUTES.leaseDetail(
              lease.id,
              initialRoom ? LeaseOrigin.Room : undefined,
            ),
          );
        },
        onError: (error: ApiError) => {
          applyApiFormErrors(
            localizeApiError(error),
            Object.keys(
              buildDefaultValues(),
            ) as (keyof CreateLeaseFormValues)[],
            form.setError,
            setGeneralError,
            NESTED_FORM_FIELDS,
          );
        },
      },
    );
  };

  return (
    <FormProvider {...form}>
      <Form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-5">
          <div>
            <h5 className="text-lg font-semibold text-gray-800 dark:text-white/90">
              {t("leases.form.information")}
            </h5>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {t("leases.form.createHint")}
            </p>
          </div>

          {generalError && (
            <p className="text-error-500 text-sm">{generalError}</p>
          )}

          {initialRoom ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <InfoItem
                label={t("common.fields.property")}
                value={
                  properties.find(
                    (property) => property.id === initialRoom.propertyId,
                  )?.name ?? "—"
                }
              />
              <InfoItem
                label={t("common.fields.room")}
                value={t("common.roomNumber", {
                  number: initialRoom.roomNumber,
                })}
              />
            </div>
          ) : (
            <LeaseRoomFields />
          )}

          <LeaseTermsFields
            isLeaseCodeOptional
            monthlyRentHint={priceHint(t, "monthlyRent", selectedRoom)}
            depositAmountHint={priceHint(t, "depositAmount", selectedRoom)}
          />

          <PreviousLeaseField roomId={roomId} />
        </div>

        <div className="mt-8 border-t border-gray-200 pt-6 dark:border-gray-800">
          <LeaseTenantsFields capacity={selectedRoom?.capacity} />
        </div>

        {selectedRoom && (
          <div className="mt-8 border-t border-gray-200 pt-6 dark:border-gray-800">
            <LeaseUtilityServicesFields propertyId={selectedRoom.propertyId} />
          </div>
        )}

        <div className="mt-8 flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={onCancel}
          >
            {t("common.actions.cancel")}
          </Button>
          <Button disabled={isSubmitting}>
            {isSubmitting ? t("common.actions.creating") : t("leases.create")}
          </Button>
        </div>
      </Form>
    </FormProvider>
  );
};
