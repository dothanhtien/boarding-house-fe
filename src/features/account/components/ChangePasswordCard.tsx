"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import Form from "@/components/form/Form";
import Label from "@/components/form/Label";
import { PasswordInput } from "@/components/form/input/PasswordInput";
import Button from "@/components/ui/button/Button";
import { ApiErrorCode } from "@/enums/apiErrorCode";
import { useChangePassword } from "@/features/auth/mutations";
import {
  buildChangePasswordSchema,
  type ChangePasswordFormValues,
} from "@/features/auth/schemas";
import { formatRetryAfter } from "@/features/auth/utils";
import { useLocalizedSchema } from "@/i18n/translator";
import type { ApiError } from "@/lib/axios";
import { applyApiFormErrors } from "@/utils/formErrors";
import type { AccountVariant } from "../constants";
import { AccountSection } from "./AccountSection";

const FORM_FIELDS: (keyof ChangePasswordFormValues)[] = [
  "currentPassword",
  "newPassword",
  "newPasswordConfirmation",
];

const EMPTY_VALUES: ChangePasswordFormValues = {
  currentPassword: "",
  newPassword: "",
  newPasswordConfirmation: "",
};

export const ChangePasswordForm: React.FC = () => {
  const [generalError, setGeneralError] = useState<string | null>(null);
  const changePassword = useChangePassword();
  const schema = useLocalizedSchema(buildChangePasswordSchema);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    trigger,
    getValues,
    formState: { errors },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY_VALUES,
    mode: "onTouched",
  });

  const onSubmit = (values: ChangePasswordFormValues) => {
    setGeneralError(null);
    changePassword.mutate(values, {
      onSuccess: () => {
        toast.success(
          "Password changed. You've been signed out on other devices.",
        );
        reset(EMPTY_VALUES);
      },
      onError: (error: ApiError) => {
        if (
          error.errorCode === ApiErrorCode.RateLimited &&
          error.retryAfterSeconds
        ) {
          setGeneralError(
            `Too many wrong passwords. Try again in ${formatRetryAfter(error.retryAfterSeconds)}.`,
          );
          return;
        }
        applyApiFormErrors(error, FORM_FIELDS, setError, setGeneralError);
      },
    });
  };

  const revalidateConfirmation = () => {
    if (getValues("newPasswordConfirmation")) {
      trigger("newPasswordConfirmation");
    }
  };

  return (
    <Form
      onSubmit={handleSubmit(onSubmit)}
      className="flex max-w-md flex-col gap-5"
    >
      {generalError && (
        <p className="text-error-500 text-sm" role="alert">
          {generalError}
        </p>
      )}

      <div>
        <Label htmlFor="currentPassword">
          Current password <span className="text-error-500">*</span>
        </Label>
        <PasswordInput
          id="currentPassword"
          autoComplete="current-password"
          error={!!errors.currentPassword}
          hint={errors.currentPassword?.message}
          {...register("currentPassword", {
            onChange: () => {
              if (getValues("newPassword")) trigger("newPassword");
            },
          })}
        />
      </div>

      <div>
        <Label htmlFor="newPassword">
          New password <span className="text-error-500">*</span>
        </Label>
        <PasswordInput
          id="newPassword"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          error={!!errors.newPassword}
          hint={errors.newPassword?.message}
          {...register("newPassword", { onChange: revalidateConfirmation })}
        />
      </div>

      <div>
        <Label htmlFor="newPasswordConfirmation">
          Confirm new password <span className="text-error-500">*</span>
        </Label>
        <PasswordInput
          id="newPasswordConfirmation"
          autoComplete="new-password"
          error={!!errors.newPasswordConfirmation}
          hint={errors.newPasswordConfirmation?.message}
          {...register("newPasswordConfirmation")}
        />
      </div>

      <div>
        <Button size="sm" disabled={changePassword.isPending}>
          {changePassword.isPending ? "Changing..." : "Change password"}
        </Button>
      </div>
    </Form>
  );
};

export const ChangePasswordCard: React.FC<{ variant: AccountVariant }> = ({
  variant,
}) => (
  <AccountSection variant={variant} title="Password">
    <p className="mb-5 text-sm text-gray-500 dark:text-gray-400">
      Changing your password signs you out on your other devices.
    </p>
    <ChangePasswordForm />
  </AccountSection>
);
