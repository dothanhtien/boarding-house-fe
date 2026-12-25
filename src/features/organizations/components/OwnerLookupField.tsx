"use client";

import { useTranslations } from "next-intl";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import Label from "@/components/form/Label";
import type { MemberCandidate, OrganizationMember } from "../types";
import { MemberLookupField } from "./MemberLookupField";

interface OwnerLookupFieldProps<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>;
  name: Path<TFieldValues>;
  organizationId: string;
  currentOwner: OrganizationMember | undefined;
  error?: string;
}

export const OwnerLookupField = <TFieldValues extends FieldValues>({
  control,
  name,
  organizationId,
  currentOwner,
  error,
}: OwnerLookupFieldProps<TFieldValues>) => {
  const t = useTranslations("organizations");

  const currentOwnerId = currentOwner?.userId ?? "";

  const getProblem = (candidate: MemberCandidate) => {
    if (candidate.id === currentOwnerId) return t("ownerField.already");
    if (!candidate.isActive) return t("locked");
    return null;
  };

  return (
    <div>
      <Label htmlFor={name}>{t("owner")}</Label>
      <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">
        {t.rich("ownerField.hint", {
          owner: currentOwner
            ? `${currentOwner.userFullName} (${currentOwner.userEmail ?? "—"})`
            : "—",
          b: (chunks) => (
            <span className="font-medium text-gray-800 dark:text-white/90">
              {chunks}
            </span>
          ),
        })}
      </p>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <MemberLookupField
            id={name}
            organizationId={organizationId}
            getProblem={getProblem}
            onChange={(userId) => field.onChange(userId || currentOwnerId)}
            placeholders={{
              phone: t("ownerField.newPhone"),
              email: t("ownerField.newEmail"),
            }}
            error={!!error}
          />
        )}
      />
      {error && <p className="text-error-500 mt-1.5 text-sm">{error}</p>}
    </div>
  );
};
