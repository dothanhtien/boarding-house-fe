"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { SquarePen } from "lucide-react";
import { toast } from "sonner";
import { useFormatDate } from "@/hooks/useFormatDate";
import AvatarText from "@/components/ui/avatar/AvatarText";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { MEDIA_ALLOWED_IMAGE_MIME_TYPES } from "@/config/media";
import {
  useDeleteMyAvatar,
  useUpdateMyAvatar,
} from "@/features/auth/mutations";
import type { AuthUser } from "@/features/auth/types";
import { InfoItem } from "@/features/tenant-portal/components/ui/InfoItem";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { DateStyle } from "@/utils/date";
import type { AccountVariant } from "../constants";
import { getAvatarFileError } from "../utils";
import { AccountSection } from "./AccountSection";
import { UpdateProfileModal } from "./UpdateProfileModal";

interface AccountCardProps {
  user: AuthUser;
  variant: AccountVariant;
}

export const AccountCard: React.FC<AccountCardProps> = ({ user, variant }) => {
  const t = useTranslations();
  const formatDate = useFormatDate();
  const localizeApiError = useLocalizeApiError();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isEditingName, setIsEditingName] = useState(false);
  const updateAvatar = useUpdateMyAvatar();
  const deleteAvatar = useDeleteMyAvatar();
  const isBusy = updateAvatar.isPending || deleteAvatar.isPending;

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const fileError = getAvatarFileError(file, t);
    if (fileError) {
      toast.error(fileError);
      return;
    }

    updateAvatar.mutate(file, {
      onSuccess: () => toast.success(t("account.photo.updated")),
      onError: (error) => toast.error(localizeApiError(error).message),
    });
  };

  const handleRemove = () => {
    deleteAvatar.mutate(undefined, {
      onSuccess: () => toast.success(t("account.photo.removed")),
      onError: (error) => toast.error(localizeApiError(error).message),
    });
  };

  return (
    <AccountSection variant={variant} title={t("account.details.title")}>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        {user.avatarUrl ? (
          <Image
            src={user.avatarUrl}
            alt=""
            width={80}
            height={80}
            unoptimized
            className="h-20 w-20 shrink-0 rounded-full object-cover"
          />
        ) : (
          <AvatarText
            name={user.fullName}
            className="h-20 w-20 shrink-0 [&>span]:text-xl"
          />
        )}

        <div className="flex flex-wrap gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept={MEDIA_ALLOWED_IMAGE_MIME_TYPES.join(",")}
            className="hidden"
            onChange={handleFileChange}
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isBusy}
            onClick={() => fileInputRef.current?.click()}
          >
            {updateAvatar.isPending
              ? t("account.photo.uploading")
              : user.avatarUrl
                ? t("account.photo.change")
                : t("account.photo.upload")}
          </Button>
          {user.avatarUrl && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isBusy}
              onClick={handleRemove}
            >
              {deleteAvatar.isPending
                ? t("account.photo.removing")
                : t("account.photo.remove")}
            </Button>
          )}
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
        <InfoItem label={t("common.fields.fullName")}>
          <span className="inline-flex items-center gap-1">
            {user.fullName}
            <button
              type="button"
              aria-label={t("account.details.editName")}
              title={t("account.details.editName")}
              onClick={() => setIsEditingName(true)}
              className="hover:text-brand-500 cursor-pointer rounded p-1 text-gray-500 transition dark:text-gray-400"
            >
              <SquarePen className="h-3.5 w-3.5" aria-hidden />
            </button>
          </span>
        </InfoItem>
        <InfoItem label={t("common.fields.email")}>
          {user.email ? (
            <span className="inline-flex flex-wrap items-center gap-2">
              <span className="min-w-0 wrap-anywhere">{user.email}</span>
              <Badge
                size="sm"
                color={user.emailVerifiedAt ? "success" : "warning"}
              >
                {user.emailVerifiedAt
                  ? t("account.details.verified")
                  : t("account.details.notVerified")}
              </Badge>
            </span>
          ) : (
            "—"
          )}
        </InfoItem>
        <InfoItem label={t("common.fields.phone")}>
          {user.phone ?? "—"}
        </InfoItem>
        <InfoItem label={t("account.details.lastSignIn")}>
          {formatDate(user.lastLoginAt, DateStyle.DateTime)}
        </InfoItem>
      </dl>
      <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
        {t(`account.details.contactNote.${variant}`)}
      </p>

      {isEditingName && (
        <UpdateProfileModal
          user={user}
          onClose={() => setIsEditingName(false)}
        />
      )}
    </AccountSection>
  );
};
