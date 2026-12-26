import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useLocalizedSchema } from "@/i18n/translator";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { Modal } from "@/components/ui/modal";
import Form from "@/components/form/Form";
import { CreateUserFormValues, buildCreateUserSchema } from "../schemas";
import { useCreateUser } from "../mutations";
import { ApiError } from "@/lib/axios";
import { applyApiFormErrors } from "@/utils/formErrors";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import Button from "@/components/ui/button/Button";
import { Select } from "@/components/form/Select";
import { RoleSlugs } from "@/enums/roles";
import { useUserRole } from "@/hooks/useUserRole";
import { usePlatformRoles } from "@/features/roles/queries";

interface CreateUserModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DEFAULT_VALUES: CreateUserFormValues = {
  email: "",
  fullName: "",
  phone: "",
  password: "",
  passwordConfirmation: "",
  platformRoleId: "",
};

export function CreateUserModal({ isOpen, onClose }: CreateUserModalProps) {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const schema = useLocalizedSchema(buildCreateUserSchema);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const createUserMutation = useCreateUser();
  const { platformRoleSlug } = useUserRole();
  const canAssignPlatformRole = platformRoleSlug === RoleSlugs.PlatformAdmin;
  const {
    data: platformRoles = [],
    isLoading: isLoadingRoles,
    isError: hasRolesError,
    refetch: refetchRoles,
  } = usePlatformRoles({ enabled: isOpen && canAssignPlatformRole });
  const platformRoleOptions = platformRoles.map((role) => ({
    value: role.id,
    label: role.name,
  }));
  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<CreateUserFormValues>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULT_VALUES,
    mode: "all",
  });

  function handleClose() {
    if (createUserMutation.isPending) return;

    reset(DEFAULT_VALUES);
    setGeneralError(null);
    createUserMutation.reset();
    onClose();
  }

  function handleCreateSuccess() {
    toast.success(t("users.created"));
    handleClose();
  }

  function onSubmit(values: CreateUserFormValues) {
    setGeneralError(null);

    createUserMutation.mutate(
      {
        email: values.email.trim() || null,
        fullName: values.fullName.trim(),
        phone: values.phone.trim() || null,
        password: values.password,
        passwordConfirmation: values.passwordConfirmation,
        platformRoleId: values.platformRoleId || null,
      },
      {
        onSuccess: handleCreateSuccess,
        onError: (error: ApiError) => {
          const renderedFields = (
            Object.keys(DEFAULT_VALUES) as (keyof CreateUserFormValues)[]
          ).filter(
            (field) => field !== "platformRoleId" || canAssignPlatformRole,
          );
          applyApiFormErrors(
            localizeApiError(error),
            renderedFields,
            setError,
            setGeneralError,
          );
        },
      },
    );
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      className="m-4 max-w-[500px]"
      closeOnBackdropClick={false}
    >
      <div className="no-scrollbar relative w-full max-w-[500px] rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900">
        <h4 className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
          {t("users.add")}
        </h4>
        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
          {t("users.createHint")}
        </p>

        <Form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          {generalError && (
            <p className="text-error-500 text-sm">{generalError}</p>
          )}

          <div>
            <Label htmlFor="fullName">
              {t("common.fields.fullName")}{" "}
              <span className="text-red-500">*</span>
            </Label>
            <Input
              id="fullName"
              type="text"
              error={!!errors.fullName}
              hint={errors.fullName?.message}
              {...register("fullName")}
            />
          </div>

          <div>
            <Label htmlFor="email">{t("common.fields.email")}</Label>
            <Input
              id="email"
              type="email"
              error={!!errors.email}
              hint={errors.email?.message}
              {...register("email", { deps: "phone" })}
            />
          </div>

          <div>
            <Label htmlFor="phone">{t("common.fields.phone")}</Label>
            <Input
              id="phone"
              type="text"
              error={!!errors.phone}
              hint={errors.phone?.message}
              {...register("phone", { deps: "email" })}
            />
          </div>

          <div>
            <Label htmlFor="password">
              {t("common.fields.password")}{" "}
              <span className="text-red-500">*</span>
            </Label>
            <Input
              id="password"
              type="password"
              error={!!errors.password}
              hint={errors.password?.message}
              {...register("password")}
            />
          </div>

          <div>
            <Label htmlFor="passwordConfirmation">
              {t("users.confirmPassword")}{" "}
              <span className="text-red-500">*</span>
            </Label>
            <Input
              id="passwordConfirmation"
              type="password"
              error={!!errors.passwordConfirmation}
              hint={errors.passwordConfirmation?.message}
              {...register("passwordConfirmation")}
            />
          </div>

          {canAssignPlatformRole && (
            <div>
              <Label htmlFor="platformRoleId">
                {t("users.platformRole.label")}
              </Label>
              <Controller
                name="platformRoleId"
                control={control}
                render={({ field }) => (
                  <Select
                    id="platformRoleId"
                    options={platformRoleOptions}
                    placeholder={
                      isLoadingRoles
                        ? t("users.platformRole.loading")
                        : hasRolesError
                          ? t("users.platformRole.loadFailedShort")
                          : t("users.platformRole.none")
                    }
                    value={field.value}
                    onChange={field.onChange}
                    error={!!errors.platformRoleId}
                  />
                )}
              />
              {hasRolesError && !errors.platformRoleId ? (
                <p className="text-error-500 mt-1.5 text-xs">
                  {t("users.platformRole.loadFailed")}{" "}
                  <button
                    type="button"
                    onClick={() => refetchRoles()}
                    className="cursor-pointer font-medium underline"
                  >
                    {t("common.actions.tryAgain")}
                  </button>
                </p>
              ) : (
                <p
                  className={`mt-1.5 text-xs ${errors.platformRoleId ? "text-error-500" : "text-gray-500"}`}
                >
                  {errors.platformRoleId?.message ??
                    t("users.platformRole.hint")}
                </p>
              )}
            </div>
          )}

          <div className="mt-2 flex items-center justify-end gap-3">
            <Button type="button" variant="outline" onClick={handleClose}>
              {t("common.actions.cancel")}
            </Button>
            <Button disabled={createUserMutation.isPending}>
              {createUserMutation.isPending
                ? t("common.actions.creating")
                : t("users.create")}
            </Button>
          </div>
        </Form>
      </div>
    </Modal>
  );
}
