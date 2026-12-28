"use client";

import React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { SkeletonList } from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routeDefinition";
import { LeaseStatus } from "@/features/leases/constants";
import { getUtcToday } from "@/utils/date";
import { useMyInvoices, useMyLeases, useTenancy } from "../queries";
import { isInvoiceUnpaid, isStayingNow } from "../utils";
import { MyInvoiceCard } from "./MyInvoiceCard";
import { MyLeaseCard } from "./MyLeaseCard";
import { PortalList } from "./ui/PortalList";
import { PortalErrorMessage } from "./ui/PortalErrorMessage";
import { PortalMessage } from "./ui/PortalMessage";
import { PortalPageHeader } from "./ui/PortalPageHeader";
import { PortalSection } from "./ui/PortalSection";

const OVERVIEW_PAGE_SIZE = 50;
const MAX_UNPAID_INVOICES = 5;

const linkClassName =
  "text-brand-500 hover:text-brand-600 text-sm font-medium hover:underline";

export const MyOverviewView: React.FC = () => {
  const t = useTranslations("tenantPortal");
  const today = getUtcToday();
  const { data: tenancy } = useTenancy();
  const hasActiveLease = (tenancy?.activeLeaseCount ?? 0) > 0;

  const leasesQuery = useMyLeases(
    { status: LeaseStatus.Active, pageSize: OVERVIEW_PAGE_SIZE },
    { enabled: hasActiveLease },
  );
  const currentLeases = (leasesQuery.data?.items ?? []).filter((lease) =>
    isStayingNow(lease, today),
  );

  const invoicesQuery = useMyInvoices({ pageSize: OVERVIEW_PAGE_SIZE });
  const unpaidInvoices = (invoicesQuery.data?.items ?? []).filter(
    isInvoiceUnpaid,
  );

  const renderLeases = () => {
    if (!hasActiveLease || (leasesQuery.data && currentLeases.length === 0)) {
      return (
        <div className="py-4 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t("overview.noActiveRental")}
          </p>
          <Link href={ROUTES.tenantPortalLeases()} className={linkClassName}>
            {t("overview.pastLeases")}
          </Link>
        </div>
      );
    }
    if (leasesQuery.isLoading) {
      return <SkeletonList rows={1} variant="cards" />;
    }
    if (leasesQuery.error) {
      return <PortalErrorMessage error={leasesQuery.error} />;
    }
    return (
      <PortalList>
        {currentLeases.map((lease) => (
          <MyLeaseCard key={lease.id} lease={lease} />
        ))}
      </PortalList>
    );
  };

  const renderInvoices = () => {
    if (invoicesQuery.isLoading) {
      return <SkeletonList rows={2} variant="cards" />;
    }
    if (invoicesQuery.error) {
      return <PortalErrorMessage error={invoicesQuery.error} />;
    }
    if (unpaidInvoices.length === 0) {
      const hasMorePages = (invoicesQuery.data?.totalPages ?? 0) > 1;
      return (
        <PortalMessage>
          {hasMorePages ? t("overview.noRecentUnpaid") : t("overview.allPaid")}
        </PortalMessage>
      );
    }
    return (
      <PortalList>
        {unpaidInvoices.slice(0, MAX_UNPAID_INVOICES).map((invoice) => (
          <MyInvoiceCard key={invoice.id} invoice={invoice} />
        ))}
      </PortalList>
    );
  };

  return (
    <div>
      <PortalPageHeader title={t("overview.title")} />

      <div className="space-y-4 md:space-y-6">
        <PortalSection
          title={t("overview.invoicesToPay")}
          action={
            <Link
              href={ROUTES.tenantPortalInvoices()}
              className={linkClassName}
            >
              {t("viewAll")}
            </Link>
          }
        >
          {renderInvoices()}
        </PortalSection>

        <PortalSection title={t("overview.whereYouLive")}>
          {renderLeases()}
        </PortalSection>
      </div>
    </div>
  );
};
