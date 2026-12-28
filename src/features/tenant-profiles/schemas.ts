import dayjs from "dayjs";
import { z } from "zod";
import type { AppTranslator } from "@/i18n/translator";
import { DateFormat } from "@/utils/date";
import {
  EMERGENCY_CONTACT_NAME_MAX_LENGTH,
  EMERGENCY_CONTACT_PHONE_MAX_LENGTH,
  Gender,
  IDENTITY_ISSUED_PLACE_MAX_LENGTH,
  IDENTITY_NUMBER_MAX_LENGTH,
  IdentityType,
  MAX_AGE_YEARS,
  PERMANENT_ADDRESS_MAX_LENGTH,
} from "./constants";
import type { TenantProfile, UpdateTenantProfilePayload } from "./types";

const IDENTITY_NUMBER_PATTERNS: Record<IdentityType, RegExp> = {
  [IdentityType.CitizenIdentityCard]: /^\d{12}$/,
  [IdentityType.Passport]: /^[A-Za-z0-9]{6,20}$/,
  [IdentityType.Other]: /^[A-Za-z0-9]{4,20}$/,
};

const today = () => dayjs().format(DateFormat.Date);

const optionalText = (t: AppTranslator, max: number, label: string) =>
  z.string().trim().max(max, t("validation.tooLong", { label, max }));

export const buildTenantProfileSchema = (t: AppTranslator) =>
  z
    .object({
      identityType: z.union([z.enum(IdentityType), z.literal("")]),
      identityNumber: optionalText(
        t,
        IDENTITY_NUMBER_MAX_LENGTH,
        t("tenantProfiles.errors.identityNumberLabel"),
      ),
      identityIssuedDate: z.string(),
      identityIssuedPlace: optionalText(
        t,
        IDENTITY_ISSUED_PLACE_MAX_LENGTH,
        t("tenantProfiles.labels.identityIssuedPlace"),
      ),
      identityExpiryDate: z.string(),
      dateOfBirth: z.string(),
      gender: z.union([z.enum(Gender), z.literal("")]),
      permanentAddress: optionalText(
        t,
        PERMANENT_ADDRESS_MAX_LENGTH,
        t("tenantProfiles.labels.permanentAddress"),
      ),
      emergencyContactName: optionalText(
        t,
        EMERGENCY_CONTACT_NAME_MAX_LENGTH,
        t("tenantProfiles.errors.emergencyContactNameLabel"),
      ),
      emergencyContactPhone: optionalText(
        t,
        EMERGENCY_CONTACT_PHONE_MAX_LENGTH,
        t("tenantProfiles.errors.emergencyContactPhoneLabel"),
      ).regex(/^(\+?\d+)?$/, t("tenantProfiles.errors.phoneDigits")),
    })
    .superRefine((values, ctx) => {
      if (values.identityType && !values.identityNumber) {
        ctx.addIssue({
          code: "custom",
          path: ["identityNumber"],
          message: t("validation.required", {
            label: t("tenantProfiles.errors.identityNumberLabel"),
          }),
        });
      }
      if (values.identityNumber && !values.identityType) {
        ctx.addIssue({
          code: "custom",
          path: ["identityType"],
          message: t("validation.required", {
            label: t("tenantProfiles.errors.identityTypeLabel"),
          }),
        });
      }
      if (values.identityType && values.identityNumber) {
        const pattern = IDENTITY_NUMBER_PATTERNS[values.identityType];
        if (!pattern.test(values.identityNumber)) {
          ctx.addIssue({
            code: "custom",
            path: ["identityNumber"],
            message: t(
              `tenantProfiles.errors.identityNumber.${values.identityType}`,
            ),
          });
        }
      }
      const hasIdentityNumber = !!values.identityNumber;
      if (
        hasIdentityNumber &&
        values.identityIssuedDate &&
        values.identityIssuedDate > today()
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["identityIssuedDate"],
          message: t("tenantProfiles.errors.issuedInFuture"),
        });
      }
      if (
        hasIdentityNumber &&
        values.identityIssuedDate &&
        values.identityExpiryDate &&
        values.identityExpiryDate <= values.identityIssuedDate
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["identityExpiryDate"],
          message: t("tenantProfiles.errors.expiryBeforeIssued"),
        });
      }
      if (values.dateOfBirth) {
        const oldest = dayjs()
          .subtract(MAX_AGE_YEARS, "year")
          .format(DateFormat.Date);
        if (values.dateOfBirth > today()) {
          ctx.addIssue({
            code: "custom",
            path: ["dateOfBirth"],
            message: t("tenantProfiles.errors.bornInFuture"),
          });
        } else if (values.dateOfBirth < oldest) {
          ctx.addIssue({
            code: "custom",
            path: ["dateOfBirth"],
            message: t("tenantProfiles.errors.tooOld", {
              years: String(MAX_AGE_YEARS),
            }),
          });
        }
      }
    });

export type TenantProfileFormValues = z.infer<
  ReturnType<typeof buildTenantProfileSchema>
>;

export const TENANT_PROFILE_FORM_FIELDS = [
  "identityType",
  "identityNumber",
  "identityIssuedDate",
  "identityIssuedPlace",
  "identityExpiryDate",
  "dateOfBirth",
  "gender",
  "permanentAddress",
  "emergencyContactName",
  "emergencyContactPhone",
] as const satisfies (keyof TenantProfileFormValues)[];

export const toTenantProfileFormValues = (
  profile: TenantProfile | null,
): TenantProfileFormValues => ({
  identityType: profile?.identityType ?? "",
  identityNumber: profile?.identityNumber ?? "",
  identityIssuedDate: profile?.identityIssuedDate ?? "",
  identityIssuedPlace: profile?.identityIssuedPlace ?? "",
  identityExpiryDate: profile?.identityExpiryDate ?? "",
  dateOfBirth: profile?.dateOfBirth ?? "",
  gender: profile?.gender ?? "",
  permanentAddress: profile?.permanentAddress ?? "",
  emergencyContactName: profile?.emergencyContactName ?? "",
  emergencyContactPhone: profile?.emergencyContactPhone ?? "",
});

const orNull = (value: string) => value.trim() || null;

function toFullPayload(
  values: TenantProfileFormValues,
): Required<UpdateTenantProfilePayload> {
  const hasIdentity = !!values.identityNumber.trim();

  return {
    identityType:
      hasIdentity && values.identityType ? values.identityType : null,
    identityNumber: hasIdentity ? values.identityNumber.trim() : null,
    identityIssuedDate: hasIdentity ? orNull(values.identityIssuedDate) : null,
    identityIssuedPlace: hasIdentity
      ? orNull(values.identityIssuedPlace)
      : null,
    identityExpiryDate: hasIdentity ? orNull(values.identityExpiryDate) : null,
    dateOfBirth: orNull(values.dateOfBirth),
    gender: values.gender || null,
    permanentAddress: orNull(values.permanentAddress),
    emergencyContactName: orNull(values.emergencyContactName),
    emergencyContactPhone: orNull(values.emergencyContactPhone),
  };
}

const IDENTITY_FIELDS = [
  "identityType",
  "identityNumber",
  "identityIssuedDate",
  "identityIssuedPlace",
  "identityExpiryDate",
] as const satisfies (keyof UpdateTenantProfilePayload)[];

export function buildTenantProfilePatch(
  original: TenantProfile | null,
  values: TenantProfileFormValues,
): UpdateTenantProfilePayload {
  const before = toFullPayload(toTenantProfileFormValues(original));
  const after = toFullPayload(values);
  const isChanged = (field: keyof UpdateTenantProfilePayload) =>
    after[field] !== before[field];
  const isIdentityChanged = IDENTITY_FIELDS.some(isChanged);

  return Object.fromEntries(
    TENANT_PROFILE_FORM_FIELDS.filter((field) =>
      (IDENTITY_FIELDS as readonly string[]).includes(field)
        ? isIdentityChanged
        : isChanged(field),
    ).map((field) => [field, after[field]]),
  );
}
