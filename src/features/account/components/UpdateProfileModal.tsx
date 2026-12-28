"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import Form from "@/components/form/Form";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { useUpdateMe } from "@/features/auth/mutations";
import {
  buildUpdateProfileSchema,
  type UpdateProfileFormValues,
} from "@/features/auth/schemas";
import type { AuthUser } from "@/features/auth/types";
import { useLocalizedSchema } from "@/i18n/translator";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { applyApiFormErrors } from "@/utils/formErrors";

interface UpdateProfileModalProps {
  user: AuthUser;
  onClose: () => void;
}

export const UpdateProfileModal: React.FC<UpdateProfileModalProps> = ({
  user,
  onClose,
}) => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const [generalError, setGeneralError] = useState<string | null>(null);
  const updateMe = useUpdateMe();
  const schema = useLocalizedSchema(buildUpdateProfileSchema);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<UpdateProfileFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: user.fullName },
    mode: "all",
  });

  const handleClose = () => {
    if (updateMe.isPending) return;
    onClose();
  };

  const onSubmit = (values: UpdateProfileFormValues) => {
    setGeneralError(null);
    updateMe.mutate(
      { fullName: values.fullName },
      {
        onSuccess: () => {
          toast.success(t("account.details.nameUpdated"));
          onClose();
        },
        onError: (error) =>
          applyApiFormErrors(
            localizeApiError(error),
            ["fullName"],
            setError,
            setGeneralError,
          ),
      },
    );
  };

  return (
    <Modal
      isOpen
      onClose={handleClose}
      className="m-4 max-w-[480px]"
      closeOnBackdropClick={false}
      labelledBy="update-profile-title"
    >
      <div className="relative w-full rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900">
        <h4
          id="update-profile-title"
          className="mb-6 text-xl font-semibold text-gray-800 dark:text-white/90"
        >
          {t("account.details.editName")}
        </h4>
        <Form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          {generalError && (
            <p className="text-error-500 text-sm" role="alert">
              {generalError}
            </p>
          )}
          <div>
            <Label htmlFor="profileFullName">
              {t("common.fields.fullName")}{" "}
              <span className="text-error-500">*</span>
            </Label>
            <Input
              id="profileFullName"
              autoComplete="name"
              error={!!errors.fullName}
              hint={errors.fullName?.message}
              {...register("fullName")}
            />
          </div>
          <div className="flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={updateMe.isPending}
              onClick={handleClose}
            >
              {t("common.actions.cancel")}
            </Button>
            <Button disabled={updateMe.isPending || !isDirty}>
              {updateMe.isPending
                ? t("common.actions.saving")
                : t("common.actions.save")}
            </Button>
          </div>
        </Form>
      </div>
    </Modal>
  );
};
