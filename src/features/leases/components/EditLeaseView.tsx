"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { PageTitle } from "@/components/common/PageTitle";
import { SkeletonForm } from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routeDefinition";
import type { LeaseOrigin } from "@/features/leases/constants";
import { useLease } from "@/features/leases/queries";
import { isLeaseEditable } from "@/features/leases/utils";
import { useProperty } from "@/features/properties/queries";
import { ChevronLeftIcon } from "@/icons";
import { EditLeaseForm } from "./EditLeaseForm";
import { Card } from "@/components/ui/card";

interface EditLeaseViewProps {
  leaseId: string;
  origin?: LeaseOrigin;
}

export function EditLeaseView({ leaseId, origin }: EditLeaseViewProps) {
  const t = useTranslations("leases");
  const localizeApiError = useLocalizeApiError();
  const router = useRouter();
  const { data: lease, isLoading, error } = useLease(leaseId);
  const { data: property } = useProperty(lease?.propertyId ?? "", {
    enabled: !!lease,
  });

  const leasePath = ROUTES.leaseDetail(leaseId, origin);

  return (
    <div>
      <PageTitle title={t("edit")} />

      <Link
        href={leasePath}
        className="mb-4 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
      >
        <ChevronLeftIcon className="h-5 w-5" />
        {t("backToLease", { code: lease?.leaseCode ?? "" })}
        {property && ` · ${property.name}`}
      </Link>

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
          <EditLeaseForm lease={lease} onDone={() => router.push(leasePath)} />
        )}
      </Card>
    </div>
  );
}
