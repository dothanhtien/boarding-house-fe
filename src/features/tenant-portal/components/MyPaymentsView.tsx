"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import Pagination from "@/components/tables/Pagination";
import { SkeletonList } from "@/components/ui/skeleton";
import { PaymentStatus } from "@/features/payments/constants";
import { useMyPayments } from "../queries";
import { MyPaymentCard } from "./MyPaymentCard";
import { PortalList } from "./ui/PortalList";
import { PortalErrorMessage } from "./ui/PortalErrorMessage";
import { PortalMessage } from "./ui/PortalMessage";
import { PortalPageHeader } from "./ui/PortalPageHeader";

const PAGE_SIZE = 10;

export const MyPaymentsView: React.FC = () => {
  const t = useTranslations();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<PaymentStatus | "">("");
  const { data, isLoading, error } = useMyPayments({
    page,
    pageSize: PAGE_SIZE,
    status: status || undefined,
  });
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
              onChange={(value) => {
                setStatus(value as PaymentStatus | "");
                setPage(1);
              }}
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
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
};
