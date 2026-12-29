import { z } from "zod";
import type { AppTranslator } from "@/i18n/translator";
import { DateStyle, type FormatDate, getUtcToday } from "@/utils/date";
import { buildLeaseUtilityServiceSelectionSchema } from "@/features/lease-utility-services/schemas";
import { money } from "@/utils/schemas";
import {
  LEASE_CODE_MAX_LENGTH,
  MAX_LEASE_TENANTS,
  TERMINATION_REASON_MAX_LENGTH,
} from "./constants";
import type { Lease } from "./types";
import { getLatestLeftDate, isBillingPeriodStart } from "./utils";

const leaseTenantSchema = z.object({
  tenantId: z.string().optional(),
  userId: z.string().min(1),
  fullName: z.string(),
  phone: z.string(),
  email: z.string(),
  isRepresentative: z.boolean(),
  joinedDate: z.string(),
});

export type LeaseTenantFormValue = z.infer<typeof leaseTenantSchema>;

const buildLeaseTenantsSchema = (t: AppTranslator) =>
  z
    .array(leaseTenantSchema)
    .max(
      MAX_LEASE_TENANTS,
      t("leases.errors.tooManyTenants", { max: MAX_LEASE_TENANTS }),
    )
    .refine(
      (tenants) =>
        tenants.filter((tenant) => tenant.isRepresentative).length <= 1,
      {
        message: t("leases.errors.oneRepresentative"),
      },
    );

const buildLeaseTermsShape = (t: AppTranslator) => ({
  previousLeaseId: z.string(),
  startDate: z
    .string()
    .min(1, t("validation.required", { label: t("leases.startDate") })),
  endDate: z.string(),
  tenants: buildLeaseTenantsSchema(t),
});

const refineDates =
  <T extends { startDate: string; endDate: string }>(
    t: AppTranslator,
    canKeepPeriodStart: (values: T) => boolean = () => false,
  ) =>
  (values: T, ctx: z.RefinementCtx) => {
    const { startDate, endDate } = values;
    if (!startDate || !endDate) return;

    if (endDate <= startDate) {
      ctx.addIssue({
        code: "custom",
        message: t("leases.errors.endBeforeStart"),
        path: ["endDate"],
      });
    } else if (
      isBillingPeriodStart(endDate, startDate) &&
      !canKeepPeriodStart(values)
    ) {
      ctx.addIssue({
        code: "custom",
        message: t("leases.errors.endOnPeriodStart"),
        path: ["endDate"],
      });
    }
  };

export const buildCreateLeaseSchema = (t: AppTranslator) =>
  z
    .object({
      ...buildLeaseTermsShape(t),
      propertyId: z.string(),
      roomId: z
        .string()
        .min(1, t("validation.required", { label: t("common.fields.room") })),
      leaseCode: z
        .string()
        .trim()
        .max(
          LEASE_CODE_MAX_LENGTH,
          t("validation.tooLong", {
            label: t("leases.leaseCode"),
            max: LEASE_CODE_MAX_LENGTH,
          }),
        ),
      monthlyRent: money(
        t("leases.monthlyRent"),
        { required: false, allowZero: false },
        t,
      ),
      depositAmount: money(
        t("leases.depositAmount"),
        {
          required: false,
          allowZero: true,
        },
        t,
      ),
      utilityServices: z.array(buildLeaseUtilityServiceSelectionSchema(t)),
    })
    .superRefine(refineDates(t));

export type CreateLeaseFormValues = z.infer<
  ReturnType<typeof buildCreateLeaseSchema>
>;

const LEASE_TERM_FIELDS = [
  "previousLeaseId",
  "leaseCode",
  "startDate",
  "endDate",
  "monthlyRent",
  "depositAmount",
] as const;

type SavedLeaseTerms = Record<(typeof LEASE_TERM_FIELDS)[number], string>;

export const buildUpdateLeaseSchema = (
  t: AppTranslator,
  savedTerms: SavedLeaseTerms,
) =>
  z
    .object({
      ...buildLeaseTermsShape(t),
      leaseCode: z
        .string()
        .trim()
        .min(1, t("validation.required", { label: t("leases.leaseCode") }))
        .max(
          LEASE_CODE_MAX_LENGTH,
          t("validation.tooLong", {
            label: t("leases.leaseCode"),
            max: LEASE_CODE_MAX_LENGTH,
          }),
        ),
      monthlyRent: money(
        t("leases.monthlyRent"),
        { required: true, allowZero: false },
        t,
      ),
      depositAmount: money(
        t("leases.depositAmount"),
        {
          required: true,
          allowZero: true,
        },
        t,
      ),
    })
    .superRefine(
      refineDates(t, (values) =>
        LEASE_TERM_FIELDS.every((field) => values[field] === savedTerms[field]),
      ),
    );

export type UpdateLeaseFormValues = z.infer<
  ReturnType<typeof buildUpdateLeaseSchema>
>;

export type LeaseTermsFormValues = Pick<
  UpdateLeaseFormValues,
  | "previousLeaseId"
  | "leaseCode"
  | "startDate"
  | "endDate"
  | "monthlyRent"
  | "depositAmount"
  | "tenants"
>;

export const buildTerminateLeaseSchema = (
  lease: Pick<Lease, "startDate" | "tenants">,
  t: AppTranslator,
  formatDate: FormatDate,
  today: string = getUtcToday(),
) => {
  const startDate = lease.startDate.slice(0, 10);
  const latestLeftDate = getLatestLeftDate(lease, today);

  return z
    .object({
      reason: z
        .string()
        .trim()
        .min(1, t("validation.required", { label: t("common.fields.reason") }))
        .max(
          TERMINATION_REASON_MAX_LENGTH,
          t("validation.tooLong", {
            label: t("common.fields.reason"),
            max: TERMINATION_REASON_MAX_LENGTH,
          }),
        ),
      leftDate: z.string().min(
        1,
        t("validation.required", {
          label: t("leases.terminateDialog.leftDate"),
        }),
      ),
    })
    .superRefine((values, ctx) => {
      const { leftDate } = values;
      if (!leftDate) return;

      if (leftDate < startDate || leftDate > latestLeftDate) {
        ctx.addIssue({
          code: "custom",
          message:
            startDate === latestLeftDate
              ? t("leases.errors.leftDateExact", {
                  date: formatDate(startDate, DateStyle.Date),
                })
              : t("leases.errors.leftDateRange", {
                  min: formatDate(startDate, DateStyle.Date),
                  max: formatDate(latestLeftDate, DateStyle.Date),
                }),
          path: ["leftDate"],
        });
        return;
      }

      const joinedLater = lease.tenants.find(
        (tenant) =>
          (tenant.leftDate === null || tenant.leftDate > leftDate) &&
          tenant.joinedDate !== null &&
          tenant.joinedDate > leftDate,
      );
      if (joinedLater) {
        ctx.addIssue({
          code: "custom",
          message: t("leases.errors.leftBeforeJoined", {
            name: joinedLater.fullName,
            date: formatDate(joinedLater.joinedDate, DateStyle.Date),
          }),
          path: ["leftDate"],
        });
      }
    });
};

export type TerminateLeaseFormValues = z.infer<
  ReturnType<typeof buildTerminateLeaseSchema>
>;
