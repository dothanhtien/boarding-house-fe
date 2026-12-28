"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { createPortal } from "react-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useLocalizedSchema } from "@/i18n/translator";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { Modal } from "@/components/ui/modal";
import Form from "@/components/form/Form";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import Button from "@/components/ui/button/Button";
import type { ApiError } from "@/lib/axios";
import { applyApiFormErrors } from "@/utils/formErrors";
import { useCreateTenant } from "@/features/tenants/mutations";
import {
  buildCreateTenantSchema,
  type CreateTenantFormValues,
} from "@/features/tenants/schemas";
import type { Tenant } from "@/features/tenants/types";
import { normalizeEmail } from "@/utils/email";
import { normalizePhone } from "@/utils/phone";

interface CreateTenantModalProps {
  initialPhone?: string;
  initialEmail?: string;
  onClose: () => void;
  onCreated: (tenant: Tenant) => void;
}

export const CreateTenantModal: React.FC<CreateTenantModalProps> = ({
  initialPhone = "",
  initialEmail = "",
  onClose,
  onCreated,
}) => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const schema = useLocalizedSchema(buildCreateTenantSchema);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const createTenantMutation = useCreateTenant();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CreateTenantFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "",
      phone: initialPhone,
      email: initialEmail,
      password: "",
      passwordConfirmation: "",
    },
    mode: "all",
  });

  const handleClose = () => {
    if (createTenantMutation.isPending) return;
    onClose();
  };

  const onSubmit = (values: CreateTenantFormValues) => {
    setGeneralError(null);

    createTenantMutation.mutate(
      {
        fullName: values.fullName.trim(),
        phone: values.phone.trim() ? normalizePhone(values.phone) : null,
        email: values.email.trim() ? normalizeEmail(values.email) : null,
        password: values.password,
        passwordConfirmation: values.passwordConfirmation,
      },
      {
        onSuccess: (tenant) => {
          toast.success(t("tenants.created"));
          onCreated(tenant);
        },
        onError: (error: ApiError) => {
          applyApiFormErrors(
            localizeApiError(error),
            ["fullName", "phone", "email", "password", "passwordConfirmation"],
            setError,
            setGeneralError,
          );
        },
      },
    );
  };

  return createPortal(
    <Modal
      isOpen
      onClose={handleClose}
      className="m-4 max-w-[500px]"
      closeOnBackdropClick={false}
    >
      <div className="no-scrollbar relative w-full max-w-[500px] rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900">
        <h4 className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
          {t("tenants.newTenant")}
        </h4>
        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
          {t("tenants.newTenantHint")}
        </p>

        <Form
          onSubmit={(event) => {
            event.stopPropagation();
            handleSubmit(onSubmit)(event);
          }}
          className="flex flex-col gap-5"
        >
          {generalError && (
            <p className="text-error-500 text-sm">{generalError}</p>
          )}

          <div>
            <Label htmlFor="tenantFullName">
              {t("common.fields.fullName")}{" "}
              <span className="text-red-500">*</span>
            </Label>
            <Input
              id="tenantFullName"
              type="text"
              error={!!errors.fullName}
              hint={errors.fullName?.message}
              {...register("fullName")}
            />
          </div>

          <div>
            <Label htmlFor="tenantPhone">{t("common.fields.phone")}</Label>
            <Input
              id="tenantPhone"
              type="tel"
              error={!!errors.phone}
              hint={errors.phone?.message}
              {...register("phone")}
            />
          </div>

          <div>
            <Label htmlFor="tenantEmail">{t("common.fields.email")}</Label>
            <Input
              id="tenantEmail"
              type="email"
              error={!!errors.email}
              hint={errors.email?.message}
              {...register("email", { deps: "phone" })}
            />
          </div>

          <div>
            <Label htmlFor="tenantPassword">
              {t("tenants.initialPassword")}{" "}
              <span className="text-red-500">*</span>
            </Label>
            <Input
              id="tenantPassword"
              type="password"
              error={!!errors.password}
              hint={errors.password?.message}
              {...register("password")}
            />
          </div>

          <div>
            <Label htmlFor="tenantPasswordConfirmation">
              {t("tenants.confirmPassword")}{" "}
              <span className="text-red-500">*</span>
            </Label>
            <Input
              id="tenantPasswordConfirmation"
              type="password"
              error={!!errors.passwordConfirmation}
              hint={errors.passwordConfirmation?.message}
              {...register("passwordConfirmation")}
            />
          </div>

          <div className="mt-2 flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={createTenantMutation.isPending}
              onClick={handleClose}
            >
              {t("common.actions.cancel")}
            </Button>
            <Button disabled={createTenantMutation.isPending}>
              {createTenantMutation.isPending
                ? t("common.actions.creating")
                : t("tenants.createAndAdd")}
            </Button>
          </div>
        </Form>
      </div>
    </Modal>,
    document.body,
  );
};
