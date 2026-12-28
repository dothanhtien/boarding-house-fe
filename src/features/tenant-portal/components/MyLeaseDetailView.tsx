"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useFormatDate } from "@/hooks/useFormatDate";
import Badge from "@/components/ui/badge/Badge";
import Pagination from "@/components/tables/Pagination";
import { SkeletonList } from "@/components/ui/skeleton";
import { BackLink } from "@/components/ui/back-link/BackLink";
import { ROUTES } from "@/config/routeDefinition";
import { LeaseStatusBadge } from "@/features/leases/components/LeaseStatusBadge";
import {
  UTILITY_TYPE_ICONS,
  UtilityBillingMethod,
} from "@/features/utility-services/constants";
import { formatReadingPeriod } from "@/features/utility-readings/utils";
import type { AppTranslator } from "@/i18n/translator";
import { formatCurrency } from "@/utils/currency";
import { DateStyle, type FormatDate } from "@/utils/date";
import {
  useMyInvoices,
  useMyLease,
  useMyLeaseUtilityReadings,
} from "../queries";
import type { MyLeaseDetail, MyStay } from "../types";
import { MyInvoiceCard } from "./MyInvoiceCard";
import { formatLeasePeriod } from "./MyLeaseCard";
import { DetailState } from "./ui/DetailState";
import { InfoItem } from "./ui/InfoItem";
import { PortalList } from "./ui/PortalList";
import { PortalErrorMessage } from "./ui/PortalErrorMessage";
import { PortalMessage } from "./ui/PortalMessage";
import { PortalPageHeader } from "./ui/PortalPageHeader";
import { PortalSection } from "./ui/PortalSection";

const INVOICES_PREVIEW_SIZE = 5;
const READINGS_PAGE_SIZE = 10;

const linkClassName =
  "text-brand-500 hover:text-brand-600 text-sm font-medium hover:underline";

const formatStay = (stay: MyStay, t: AppTranslator, formatDate: FormatDate) =>
  `${formatDate(stay.joinedDate, DateStyle.Date)} → ${
    stay.leftDate
      ? formatDate(stay.leftDate, DateStyle.Date)
      : t("tenantPortal.leaseDetail.now")
  }`;

const LeaseSummary: React.FC<{ lease: MyLeaseDetail }> = ({ lease }) => {
  const t = useTranslations();
  const formatDate = useFormatDate();

  return (
    <PortalSection>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
        <InfoItem label={t("tenantPortal.leaseDetail.organization")}>
          {lease.organizationName}
        </InfoItem>
        <InfoItem label={t("tenantPortal.leaseDetail.property")}>
          {lease.propertyName}
        </InfoItem>
        {lease.propertyAddress && (
          <InfoItem label={t("tenantPortal.leaseDetail.address")}>
            {lease.propertyAddress}
          </InfoItem>
        )}
        <InfoItem label={t("tenantPortal.leaseDetail.period")}>
          {formatLeasePeriod(lease, t, formatDate)}
        </InfoItem>
        <InfoItem label={t("tenantPortal.leaseDetail.monthlyRent")}>
          {formatCurrency(lease.monthlyRent)}
        </InfoItem>
        <InfoItem label={t("tenantPortal.leaseDetail.deposit")}>
          {formatCurrency(lease.depositAmount)}
        </InfoItem>
        {lease.billingDay !== null && (
          <InfoItem label={t("tenantPortal.leaseDetail.billingDay")}>
            {t("tenantPortal.leaseDetail.billingDayValue", {
              day: lease.billingDay,
            })}
          </InfoItem>
        )}
        {lease.signedAt && (
          <InfoItem label={t("tenantPortal.leaseDetail.signed")}>
            {formatDate(lease.signedAt, DateStyle.Date)}
          </InfoItem>
        )}
        {lease.terminatedAt && (
          <InfoItem label={t("tenantPortal.leaseDetail.terminated")}>
            {formatDate(lease.terminatedAt, DateStyle.Date)}
          </InfoItem>
        )}
      </dl>
    </PortalSection>
  );
};

const StaysSection: React.FC<{ lease: MyLeaseDetail }> = ({ lease }) => {
  const t = useTranslations();
  const formatDate = useFormatDate();

  return (
    <PortalSection title={t("tenantPortal.leaseDetail.yourStay")}>
      <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
        {lease.myStays.map((stay) => (
          <li key={stay.joinedDate} className="tabular-nums">
            {formatStay(stay, t, formatDate)}
          </li>
        ))}
      </ul>
      {lease.isRepresentative && (
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
          {t("tenantPortal.leaseDetail.youAreRepresentative")}
        </p>
      )}
    </PortalSection>
  );
};

const RoommatesSection: React.FC<{ lease: MyLeaseDetail }> = ({ lease }) => {
  const t = useTranslations();
  const formatDate = useFormatDate();

  return (
    <PortalSection title={t("tenantPortal.leaseDetail.people")}>
      <ul className="divide-y divide-gray-100 dark:divide-white/5">
        {lease.tenants.map((tenant, index) => (
          <li
            // Roommates come without ids (the backend shares names only).
            key={`${tenant.fullName}-${tenant.joinedDate}-${index}`}
            className={`flex flex-wrap items-center justify-between gap-2 py-2 ${
              tenant.leftDate ? "opacity-60" : ""
            }`}
          >
            <span className="flex items-center gap-2 text-sm font-medium text-gray-800 dark:text-white/90">
              {tenant.fullName}
              {tenant.isRepresentative && (
                <Badge size="sm" color="primary">
                  {t("tenantPortal.leaseDetail.representative")}
                </Badge>
              )}
            </span>
            <span className="text-xs text-gray-500 tabular-nums dark:text-gray-400">
              {formatStay(tenant, t, formatDate)}
            </span>
          </li>
        ))}
      </ul>
    </PortalSection>
  );
};

const ServicesSection: React.FC<{ lease: MyLeaseDetail }> = ({ lease }) => {
  const t = useTranslations();

  return (
    <PortalSection title={t("tenantPortal.leaseDetail.services")}>
      {lease.utilityServices.length === 0 ? (
        <PortalMessage>
          {t("tenantPortal.leaseDetail.noServices")}
        </PortalMessage>
      ) : (
        <ul className="divide-y divide-gray-100 dark:divide-white/5">
          {lease.utilityServices.map((service) => {
            const Icon = UTILITY_TYPE_ICONS[service.type];
            const showQuantity =
              service.billingMethod === UtilityBillingMethod.Fixed &&
              service.quantity !== 1;
            return (
              <li
                key={service.serviceId}
                className="flex items-center justify-between gap-3 py-2"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Icon
                    className="h-4 w-4 shrink-0 text-gray-400"
                    aria-hidden
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-gray-800 dark:text-white/90">
                      {service.name}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {t(
                        `utilityServices.billingMethod.${service.billingMethod}`,
                      )}
                      {showQuantity && ` · × ${service.quantity}`}
                    </span>
                  </span>
                </span>
                <span className="text-sm text-gray-700 tabular-nums dark:text-gray-300">
                  {formatCurrency(service.unitPrice)} / {service.unit}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </PortalSection>
  );
};

const ReadingsSection: React.FC<{ leaseId: string }> = ({ leaseId }) => {
  const t = useTranslations();
  const formatDate = useFormatDate();
  const [page, setPage] = useState(1);
  const { data, isLoading, error } = useMyLeaseUtilityReadings(leaseId, {
    page,
    pageSize: READINGS_PAGE_SIZE,
  });
  const readings = data?.items ?? [];

  return (
    <PortalSection title={t("tenantPortal.leaseDetail.readings")}>
      {isLoading && <SkeletonList rows={3} variant="divided" />}
      {error && <PortalErrorMessage error={error} />}
      {data && readings.length === 0 && (
        <PortalMessage>
          {t("tenantPortal.leaseDetail.noReadings")}
        </PortalMessage>
      )}
      {readings.length > 0 && (
        <ul className="divide-y divide-gray-100 dark:divide-white/5">
          {readings.map((reading) => (
            <li
              key={reading.id}
              className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 py-2"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {reading.serviceName} ·{" "}
                  {formatReadingPeriod(reading, t, formatDate)}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {t("tenantPortal.leaseDetail.readOn", {
                    date: formatDate(reading.readOn, DateStyle.Date),
                  })}
                  {reading.invoiceNumber && ` · ${reading.invoiceNumber}`}
                  {reading.imageUrl && (
                    <>
                      {" · "}
                      <a
                        href={reading.imageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand-500 hover:underline"
                      >
                        {t("tenantPortal.leaseDetail.photo")}
                      </a>
                    </>
                  )}
                </p>
              </div>
              <div className="text-right text-sm tabular-nums">
                <p className="font-medium text-gray-800 dark:text-white/90">
                  {reading.consumption ?? "—"} {reading.unit}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {reading.previousValue ?? "—"} → {reading.currentValue}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
      {data && data.totalPages > 1 && (
        <div className="mt-3">
          <Pagination
            currentPage={data.page}
            totalPages={data.totalPages}
            onPageChange={setPage}
          />
        </div>
      )}
    </PortalSection>
  );
};

const InvoicesSection: React.FC<{ leaseId: string }> = ({ leaseId }) => {
  const t = useTranslations();
  const { data, isLoading, error } = useMyInvoices({
    leaseId,
    pageSize: INVOICES_PREVIEW_SIZE,
  });
  const invoices = data?.items ?? [];

  return (
    <PortalSection
      title={t("tenantPortal.leaseDetail.invoices")}
      action={
        data && data.totalItems > INVOICES_PREVIEW_SIZE ? (
          <Link
            href={ROUTES.tenantPortalInvoices({ leaseId })}
            className={linkClassName}
          >
            {t("tenantPortal.viewAll")}
          </Link>
        ) : undefined
      }
    >
      {isLoading && <SkeletonList rows={2} variant="cards" />}
      {error && <PortalErrorMessage error={error} />}
      {data && invoices.length === 0 && (
        <PortalMessage>
          {t("tenantPortal.leaseDetail.noInvoices")}
        </PortalMessage>
      )}
      {invoices.length > 0 && (
        <PortalList>
          {invoices.map((invoice) => (
            <MyInvoiceCard key={invoice.id} invoice={invoice} />
          ))}
        </PortalList>
      )}
    </PortalSection>
  );
};

interface MyLeaseDetailViewProps {
  leaseId: string;
}

export const MyLeaseDetailView: React.FC<MyLeaseDetailViewProps> = ({
  leaseId,
}) => {
  const t = useTranslations("tenantPortal");
  const { data: lease, isLoading, error } = useMyLease(leaseId);

  return (
    <div>
      <PortalPageHeader
        back={
          <BackLink
            fallbackHref={ROUTES.tenantPortalLeases()}
            className="mb-3"
          />
        }
        title={
          lease ? t("room", { room: lease.roomNumber }) : t("leaseDetail.title")
        }
        subtitle={lease?.leaseCode}
        aside={lease && <LeaseStatusBadge status={lease.status} />}
      />

      <DetailState
        isLoading={isLoading}
        error={error}
        notFoundMessage={t("leaseDetail.notFound")}
      />

      {lease && (
        <div className="grid grid-cols-1 items-start gap-4 md:gap-6 lg:grid-cols-3">
          <div className="space-y-4 md:space-y-6 lg:col-span-2">
            <LeaseSummary lease={lease} />
            <InvoicesSection leaseId={lease.id} />
            <ReadingsSection leaseId={lease.id} />
          </div>
          <div className="space-y-4 md:space-y-6">
            <StaysSection lease={lease} />
            <ServicesSection lease={lease} />
            <RoommatesSection lease={lease} />
          </div>
        </div>
      )}
    </div>
  );
};
