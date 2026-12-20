"use client";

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
  const currentOwnerId = currentOwner?.userId ?? "";

  const getProblem = (candidate: MemberCandidate) => {
    if (candidate.id === currentOwnerId) return "Already the owner.";
    if (!candidate.isActive) return "This account is locked.";
    return null;
  };

  return (
    <div>
      <Label htmlFor={name}>Owner</Label>
      <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">
        Current owner:{" "}
        <span className="font-medium text-gray-800 dark:text-white/90">
          {currentOwner
            ? `${currentOwner.userFullName} (${currentOwner.userEmail ?? "—"})`
            : "—"}
        </span>
        . To transfer ownership, find the new owner by phone or email.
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
              phone: "New owner's phone, e.g. 0912 345 678",
              email: "New owner's email",
            }}
            error={!!error}
          />
        )}
      />
      {error && <p className="text-error-500 mt-1.5 text-sm">{error}</p>}
    </div>
  );
};
