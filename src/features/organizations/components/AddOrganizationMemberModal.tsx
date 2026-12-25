"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useLocalizedSchema } from "@/i18n/translator";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { Modal } from "@/components/ui/modal";
import Form from "@/components/form/Form";
import Label from "@/components/form/Label";
import { SearchableSelect } from "@/components/form/SearchableSelect";
import Button from "@/components/ui/button/Button";
import { HttpStatus } from "@/enums/httpStatus";
import { ApiError } from "@/lib/axios";
import { applyApiFormErrors } from "@/utils/formErrors";
import { useAssignableOrganizationRoles } from "@/features/roles/queries";
import { useUsers } from "@/features/users/queries";
import { useAddOrganizationMember } from "../mutations";
import {
  AddOrganizationMemberFormValues,
  buildAddOrganizationMemberSchema,
} from "../schemas";
import type { Organization } from "../types";
import { MemberLookupField, memberCandidateProblem } from "./MemberLookupField";

interface UserSearchSelectProps {
  value: string;
  onChange: (userId: string) => void;
  memberUserIds: Set<string>;
  error: boolean;
}

const UserSearchSelect: React.FC<UserSearchSelectProps> = ({
  value,
  onChange,
  memberUserIds,
  error,
}) => {
  const t = useTranslations("organizations");
  const [userSearch, setUserSearch] = useState("");
  const { data: usersData, isLoading } = useUsers({
    isActive: true,
    search: userSearch || undefined,
    pageSize: 10,
  });
  const options = (usersData?.items ?? []).map((user) => {
    const isMember = memberUserIds.has(user.id);
    return {
      value: user.id,
      label: `${user.fullName} (${user.email ?? user.phone ?? "—"})`,
      disabled: isMember,
      hint: isMember ? t("members.alreadyMemberShort") : undefined,
    };
  });

  return (
    <SearchableSelect
      id="userId"
      options={options}
      placeholder={isLoading ? t("userSelect.loading") : t("userSelect.select")}
      searchPlaceholder={t("userSelect.searchPlaceholder")}
      emptyMessage={t("userSelect.none")}
      isLoading={isLoading}
      value={value}
      onChange={onChange}
      onSearchChange={setUserSearch}
      error={error}
    />
  );
};

interface AddOrganizationMemberModalProps {
  organization: Organization;
  searchAllUsers: boolean;
  isOpen: boolean;
  onClose: () => void;
}

const DEFAULT_VALUES: AddOrganizationMemberFormValues = { userId: "" };

export const AddOrganizationMemberModal: React.FC<
  AddOrganizationMemberModalProps
> = ({ organization, searchAllUsers, isOpen, onClose }) => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const schema = useLocalizedSchema(buildAddOrganizationMemberSchema);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [pickerKey, setPickerKey] = useState(0);
  const addMemberMutation = useAddOrganizationMember();

  const {
    data: assignableRoles,
    isLoading: isLoadingRoles,
    error: rolesError,
    refetch: refetchRoles,
    isFetching: isFetchingRoles,
  } = useAssignableOrganizationRoles({ enabled: isOpen && searchAllUsers });
  const staffRole = assignableRoles?.[0];
  const staffRoleName = staffRole?.name ?? t("organizations.members.staffRole");
  const isRoleMissing = searchAllUsers && !isLoadingRoles && !staffRole;

  const memberUserIds = new Set(
    (organization.members ?? []).map((member) => member.userId),
  );

  const {
    handleSubmit,
    control,
    setError,
    reset,
    formState: { errors },
  } = useForm<AddOrganizationMemberFormValues>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULT_VALUES,
  });

  function resetAndClose() {
    reset(DEFAULT_VALUES);
    setGeneralError(null);
    setPickerKey((key) => key + 1);
    addMemberMutation.reset();
    onClose();
  }

  function handleClose() {
    if (addMemberMutation.isPending) return;
    resetAndClose();
  }

  function onSubmit(values: AddOrganizationMemberFormValues) {
    setGeneralError(null);

    if (searchAllUsers && !staffRole) return;

    addMemberMutation.mutate(
      {
        organizationId: organization.id,
        payload: {
          userId: values.userId,
          ...(searchAllUsers && staffRole ? { roleId: staffRole.id } : {}),
        },
      },
      {
        onSuccess: (member) => {
          toast.success(
            t("organizations.members.added", {
              name: member.userFullName,
              organization: organization.name,
            }),
          );
          resetAndClose();
        },
        onError: (error: ApiError) => {
          if (error.status === HttpStatus.Conflict) {
            setError("userId", { message: localizeApiError(error).message });
            return;
          }
          applyApiFormErrors(
            localizeApiError(error),
            ["userId"],
            setError,
            setGeneralError,
          );
        },
      },
    );
  }

  const isSubmitDisabled =
    addMemberMutation.isPending ||
    (searchAllUsers && (isLoadingRoles || !staffRole));

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      className="m-4 max-w-[520px]"
      closeOnBackdropClick={false}
      labelledBy="addOrganizationMemberTitle"
    >
      <div className="relative w-full max-w-[520px] rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900">
        <h4
          id="addOrganizationMemberTitle"
          className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white/90"
        >
          {t("organizations.members.add")}
        </h4>
        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
          {t.rich("organizations.members.addHint", {
            organization: organization.name,
            role: staffRoleName,
            b: (chunks) => (
              <span className="font-medium text-gray-700 dark:text-gray-300">
                {chunks}
              </span>
            ),
          })}
        </p>

        <Form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          {generalError && (
            <p className="text-error-500 text-sm">{generalError}</p>
          )}

          {isRoleMissing && (
            <div className="text-error-500 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <p>
                {rolesError
                  ? t("organizations.members.roleLoadFailed", {
                      message: localizeApiError(rolesError).message,
                    })
                  : t("organizations.members.roleMissing")}
              </p>
              {rolesError && (
                <button
                  type="button"
                  disabled={isFetchingRoles}
                  onClick={() => refetchRoles()}
                  className="cursor-pointer font-medium underline disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isFetchingRoles
                    ? t("common.actions.retrying")
                    : t("common.actions.retry")}
                </button>
              )}
            </div>
          )}

          <div>
            <Label htmlFor="userId">
              {t("organizations.members.user")}{" "}
              <span className="text-red-500">*</span>
            </Label>
            <Controller
              name="userId"
              control={control}
              render={({ field }) =>
                searchAllUsers ? (
                  <UserSearchSelect
                    key={pickerKey}
                    value={field.value}
                    onChange={field.onChange}
                    memberUserIds={memberUserIds}
                    error={!!errors.userId}
                  />
                ) : (
                  <MemberLookupField
                    key={pickerKey}
                    id="userId"
                    organizationId={organization.id}
                    getProblem={memberCandidateProblem(memberUserIds, t)}
                    onChange={field.onChange}
                    error={!!errors.userId}
                  />
                )
              }
            />
            {errors.userId && (
              <p className="text-error-500 mt-1.5 text-sm">
                {errors.userId.message}
              </p>
            )}
          </div>

          <div className="mt-1 flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={addMemberMutation.isPending}
              onClick={handleClose}
            >
              {t("common.actions.cancel")}
            </Button>
            <Button disabled={isSubmitDisabled}>
              {addMemberMutation.isPending
                ? t("common.actions.adding")
                : t("organizations.members.add")}
            </Button>
          </div>
        </Form>
      </div>
    </Modal>
  );
};
