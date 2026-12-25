"use client";

import React from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { PageTitle } from "@/components/common/PageTitle";
import { SkeletonForm } from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routeDefinition";
import { useRoom } from "@/features/rooms/queries";
import { ChevronLeftIcon } from "@/icons";
import { CreateLeaseForm } from "./CreateLeaseForm";
import { Card } from "@/components/ui/card";

interface CreateLeaseViewProps {
  initialRoomId?: string;
}

export const CreateLeaseView: React.FC<CreateLeaseViewProps> = ({
  initialRoomId,
}) => {
  const t = useTranslations("leases");
  const localizeApiError = useLocalizeApiError();
  const router = useRouter();
  const {
    data: initialRoom,
    isLoading,
    error,
  } = useRoom(initialRoomId ?? "", { enabled: !!initialRoomId });

  const backPath =
    initialRoomId && initialRoom
      ? ROUTES.roomDetail(initialRoom.id)
      : ROUTES.leases();

  return (
    <div>
      <PageTitle title={t("newLease")} />

      <Link
        href={backPath}
        className="mb-4 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
      >
        <ChevronLeftIcon className="h-5 w-5" />
        {initialRoom
          ? t("backToRoom", { number: initialRoom.roomNumber })
          : t("backToLeases")}
      </Link>

      <Card>
        {initialRoomId && isLoading && <SkeletonForm fields={8} />}

        {initialRoomId && error && !isLoading && (
          <p className="text-error-500 text-sm">
            {localizeApiError(error).message}
          </p>
        )}

        {(!initialRoomId || initialRoom) && (
          <CreateLeaseForm
            initialRoom={initialRoom}
            onCancel={() => router.push(backPath)}
          />
        )}
      </Card>
    </div>
  );
};
