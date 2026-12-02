import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import Form from "@/components/form/Form";
import { CreateUserFormValues, createUserSchema } from "../schemas";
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
    resolver: zodResolver(createUserSchema),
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
    toast.success("User created successfully");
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
          applyApiFormErrors(error, renderedFields, setError, setGeneralError);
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
          Add user
        </h4>
        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
          Fill in the user&apos;s information to add them to the system. An
          email or a phone number is required.
        </p>

        <Form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          {generalError && (
            <p className="text-error-500 text-sm">{generalError}</p>
          )}

          <div>
            <Label htmlFor="fullName">
              Full name <span className="text-red-500">*</span>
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
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              error={!!errors.email}
              hint={errors.email?.message}
              {...register("email", { deps: "phone" })}
            />
          </div>

          <div>
            <Label htmlFor="phone">Phone</Label>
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
              Password <span className="text-red-500">*</span>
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
              Confirm password <span className="text-red-500">*</span>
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
              <Label htmlFor="platformRoleId">Platform role</Label>
              <Controller
                name="platformRoleId"
                control={control}
                render={({ field }) => (
                  <Select
                    id="platformRoleId"
                    options={platformRoleOptions}
                    placeholder={
                      isLoadingRoles
                        ? "Loading roles..."
                        : hasRolesError
                          ? "Couldn't load roles"
                          : "No platform role"
                    }
                    value={field.value}
                    onChange={field.onChange}
                    error={!!errors.platformRoleId}
                  />
                )}
              />
              {hasRolesError && !errors.platformRoleId ? (
                <p className="text-error-500 mt-1.5 text-xs">
                  Couldn&apos;t load platform roles.{" "}
                  <button
                    type="button"
                    onClick={() => refetchRoles()}
                    className="cursor-pointer font-medium underline"
                  >
                    Try again
                  </button>
                </p>
              ) : (
                <p
                  className={`mt-1.5 text-xs ${errors.platformRoleId ? "text-error-500" : "text-gray-500"}`}
                >
                  {errors.platformRoleId?.message ??
                    "Leave empty for users who only work inside organizations or rent rooms."}
                </p>
              )}
            </div>
          )}

          <div className="mt-2 flex items-center justify-end gap-3">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              disabled={
                createUserMutation.isPending ||
                (canAssignPlatformRole && (isLoadingRoles || hasRolesError))
              }
            >
              {createUserMutation.isPending ? "Creating..." : "Create user"}
            </Button>
          </div>
        </Form>
      </div>
    </Modal>
  );
}
