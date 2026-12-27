"use client";

import React from "react";
import { useTranslations } from "next-intl";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import Pagination from "@/components/tables/Pagination";
import { SkeletonList } from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routeDefinition";
import { PaymentStatus } from "@/features/payments/constants";
import { parsePaymentListQuery } from "@/features/payments/utils";
import { useClampPage } from "@/hooks/useClampPage";
import { useListPageState } from "@/hooks/useListPageState";
import { useUrlFilters } from "@/hooks/useUrlFilters";
import { useMyPayments } from "../queries";
import { MyPaymentCard } from "./MyPaymentCard";
import { PortalList } from "./ui/PortalList";
import { PortalErrorMessage } from "./ui/PortalErrorMessage";
import { PortalMessage } from "./ui/PortalMessage";
import { PortalPageHeader } from "./ui/PortalPageHeader";

const PAGE_SIZE = 10;

export const MyPaymentsView: React.FC = () => {
  const t = useTranslations();
  const { page, handlePageChange } = useListPageState();
  const [{ status }, updateFilters] = useUrlFilters({
    parse: parsePaymentListQuery,
    toHref: (filters) =>
      ROUTES.tenantPortalPayments({ status: filters.status }),
  });
  const { data, isLoading, isFetching, error } = useMyPayments({
    page,
    pageSize: PAGE_SIZE,
    status: status || undefined,
  });
  useClampPage(page, isFetching ? undefined : data?.totalPages);
  const payments = data?.items ?? [];

  return (
    <div>
      <PortalPageHeader
        title={t("tenantPortal.payments.title")}
        aside={
          <div className="w-full sm:w-44">
            <Label htmlFor="myPaymentStatusFilter" className="sr-only">
              {t("tenantPortal.status")}
            </Label>
            <Select
              id="myPaymentStatusFilter"
              options={Object.values(PaymentStatus).map((value) => ({
                value,
                label: t(`payments.status.${value}`),
              }))}
              placeholder={t("tenantPortal.allStatuses")}
              value={status}
              onChange={(value) =>
                updateFilters({ status: value as PaymentStatus | "" })
              }
            />
          </div>
        }
      />

      {isLoading && <SkeletonList rows={4} variant="cards" />}
      {error && <PortalErrorMessage error={error} />}
      {data && payments.length === 0 && (
        <PortalMessage>
          {status
            ? t("tenantPortal.payments.emptyFiltered")
            : t("tenantPortal.payments.empty")}
        </PortalMessage>
      )}

      {payments.length > 0 && (
        <PortalList>
          {payments.map((payment) => (
            <MyPaymentCard key={payment.id} payment={payment} />
          ))}
        </PortalList>
      )}

      {data && data.totalPages > 1 && (
        <div className="mt-4">
          <Pagination
            currentPage={data.page}
            totalPages={data.totalPages}
            onPageChange={(nextPage) =>
              handlePageChange(nextPage, data.totalPages)
            }
          />
        </div>
      )}
    </div>
  );
};
