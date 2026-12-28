"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { useGoBack } from "@/hooks/useGoBack";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { PageTitle } from "@/components/common/PageTitle";
import { BackLink } from "@/components/ui/back-link/BackLink";
import { SkeletonForm } from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routeDefinition";
import { useLease } from "@/features/leases/queries";
import { isLeaseEditable } from "@/features/leases/utils";
import { EditLeaseForm } from "./EditLeaseForm";
import { Card } from "@/components/ui/card";

interface EditLeaseViewProps {
  leaseId: string;
}

export function EditLeaseView({ leaseId }: EditLeaseViewProps) {
  const t = useTranslations("leases");
  const localizeApiError = useLocalizeApiError();
  const { data: lease, isLoading, error } = useLease(leaseId);

  const leasePath = ROUTES.leaseDetail(leaseId);
  const goBack = useGoBack(leasePath);

  return (
    <div>
      <PageTitle title={t("edit")} />

      <BackLink fallbackHref={leasePath} />

      <Card>
        {isLoading && <SkeletonForm fields={8} />}

        {error && !isLoading && (
          <p className="text-error-500 text-sm">
            {localizeApiError(error).message}
          </p>
        )}

        {lease && !isLeaseEditable(lease) && (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t.rich("form.notEditable", {
              link: (chunks) => (
                <Link
                  href={leasePath}
                  className="text-brand-500 hover:underline"
                >
                  {chunks}
                </Link>
              ),
            })}
          </p>
        )}

        {lease && isLeaseEditable(lease) && (
          <EditLeaseForm lease={lease} onDone={goBack} />
        )}
      </Card>
    </div>
  );
}
