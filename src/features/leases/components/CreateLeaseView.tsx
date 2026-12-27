"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { useGoBack } from "@/hooks/useGoBack";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { PageTitle } from "@/components/common/PageTitle";
import { BackLink } from "@/components/ui/back-link/BackLink";
import { SkeletonForm } from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routeDefinition";
import { useRoom } from "@/features/rooms/queries";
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
  const {
    data: initialRoom,
    isLoading,
    error,
  } = useRoom(initialRoomId ?? "", { enabled: !!initialRoomId });

  const backPath =
    initialRoomId && initialRoom
      ? ROUTES.roomDetail(initialRoom.id)
      : ROUTES.leases();
  const goBack = useGoBack(backPath);

  return (
    <div>
      <PageTitle title={t("newLease")} />

      <BackLink fallbackHref={backPath} />

      <Card>
        {initialRoomId && isLoading && <SkeletonForm fields={8} />}

        {initialRoomId && error && !isLoading && (
          <p className="text-error-500 text-sm">
            {localizeApiError(error).message}
          </p>
        )}

        {(!initialRoomId || initialRoom) && (
          <CreateLeaseForm initialRoom={initialRoom} onCancel={goBack} />
        )}
      </Card>
    </div>
  );
};
