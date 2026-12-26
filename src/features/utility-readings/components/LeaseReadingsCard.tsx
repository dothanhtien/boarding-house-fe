"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { Gauge, Image as ImageIcon } from "lucide-react";
import { useFormatDate } from "@/hooks/useFormatDate";
import type { AppTranslator } from "@/i18n/translator";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import Checkbox from "@/components/form/input/Checkbox";
import { Select } from "@/components/form/Select";
import Pagination from "@/components/tables/Pagination";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { Card } from "@/components/ui/card";
import { ImageViewer } from "@/components/ui/image-viewer/ImageViewer";
import { SkeletonList } from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routeDefinition";
import { LeaseStatus } from "@/features/leases/constants";
import { useIsLeaseRenewed } from "@/features/leases/queries";
import type { Lease } from "@/features/leases/types";
import { useLeaseUtilityServices } from "@/features/lease-utility-services/queries";
import { UtilityBillingMethod } from "@/features/utility-services/constants";
import { UtilityReadingType } from "@/features/utility-readings/constants";
import {
  useLeaseUtilityReadings,
  useUtilityReadingRoomMeters,
} from "@/features/utility-readings/queries";
import type { UtilityReading } from "@/features/utility-readings/types";
import {
  type MoveReadingType,
  canRecordMoveIn,
  formatMeterValue,
  needsMoveOut,
} from "@/features/utility-readings/utils";
import { DateStyle } from "@/utils/date";
import { formatMonth } from "@/utils/month";

const PAGE_SIZE = 10;
const RECENT_READINGS_PAGE_SIZE = 20;
const ALL_SERVICES = "";

const linkClassName = "text-brand-500 hover:text-brand-600 hover:underline";

interface LeaseReadingsCardProps {
  lease: Lease;
  onRecord: (type: MoveReadingType) => void;
}

const formatReadingType = (reading: UtilityReading, t: AppTranslator) =>
  reading.type === UtilityReadingType.Periodic && reading.readingMonth
    ? t("utilityReadings.month", { month: formatMonth(reading.readingMonth) })
    : t(`utilityReadings.type.${reading.type}`);

export const LeaseReadingsCard: React.FC<LeaseReadingsCardProps> = ({
  lease,
  onRecord,
}) => {
  const t = useTranslations();
  const formatDate = useFormatDate();
  const localizeApiError = useLocalizeApiError();
  const [serviceId, setServiceId] = useState(ALL_SERVICES);
  const [notInvoicedOnly, setNotInvoicedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [photo, setPhoto] = useState<UtilityReading | null>(null);

  const { data, isLoading, error } = useLeaseUtilityReadings(lease.id, {
    serviceId: serviceId || undefined,
    invoiced: notInvoicedOnly ? false : undefined,
    page,
    pageSize: PAGE_SIZE,
  });
  const { data: recentReadings } = useLeaseUtilityReadings(lease.id, {
    pageSize: RECENT_READINGS_PAGE_SIZE,
  });
  const isClosed =
    lease.status === LeaseStatus.Terminated ||
    lease.status === LeaseStatus.Expired;
  const { isRenewed, isKnown: isRenewalKnown } = useIsLeaseRenewed(lease, {
    enabled: isClosed,
  });
  const { data: services } = useLeaseUtilityServices(lease.id);
  const mayMoveIn =
    lease.status === LeaseStatus.Active && !lease.previousLeaseId;
  const { data: roomMeters } = useUtilityReadingRoomMeters(
    lease.roomId,
    undefined,
    { enabled: mayMoveIn },
  );

  const meteredServices = (services ?? []).filter(
    (service) => service.billingMethod === UtilityBillingMethod.Metered,
  );
  const serviceOptions = [
    { value: ALL_SERVICES, label: t("utilityReadings.allServices") },
    ...meteredServices.map((service) => ({
      value: service.serviceId,
      label: service.name,
    })),
  ];

  const getRecordAction = (): MoveReadingType | null => {
    if (!recentReadings) return null;
    if (isClosed) {
      return services &&
        isRenewalKnown &&
        needsMoveOut(
          lease,
          recentReadings,
          isRenewed,
          meteredServices.map((service) => service.serviceId),
        )
        ? UtilityReadingType.MoveOut
        : null;
    }
    return roomMeters && canRecordMoveIn(lease, recentReadings, roomMeters)
      ? UtilityReadingType.MoveIn
      : null;
  };
  const recordAction = getRecordAction();

  const readings = data?.items ?? [];
  const isFiltered = serviceId !== ALL_SERVICES || notInvoicedOnly;

  return (
    <Card>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 lg:mb-6">
        <div className="flex items-center gap-3">
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            {t("utilityReadings.title")}
          </h4>
          {data && (
            <span className="text-sm text-gray-500 dark:text-gray-400">
              ({data.totalItems})
            </span>
          )}
        </div>
        {recordAction && (
          <Button
            type="button"
            size="sm"
            variant={
              recordAction === UtilityReadingType.MoveOut
                ? "primary"
                : "outline"
            }
            startIcon={<Gauge className="h-4 w-4" aria-hidden />}
            onClick={() => onRecord(recordAction)}
          >
            {t(`utilityReadings.record.${recordAction}`)}
          </Button>
        )}
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="sm:w-56">
          <Select
            id="leaseReadingsService"
            options={serviceOptions}
            value={serviceId}
            onChange={(value) => {
              setServiceId(value);
              setPage(1);
            }}
          />
        </div>
        <Checkbox
          id="leaseReadingsNotInvoiced"
          label={t("utilityReadings.notInvoicedOnly")}
          checked={notInvoicedOnly}
          onChange={(checked) => {
            setNotInvoicedOnly(checked);
            setPage(1);
          }}
        />
      </div>

      {isLoading && <SkeletonList rows={3} variant="divided" />}
      {error && (
        <p className="text-error-500 text-sm">
          {localizeApiError(error).message}
        </p>
      )}

      {data && readings.length === 0 && (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {isFiltered
            ? t("utilityReadings.noMatch")
            : t("utilityReadings.noneOnLease")}
        </p>
      )}

      {readings.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="text-theme-xs border-b border-gray-100 text-left text-gray-500 dark:border-white/5 dark:text-gray-400">
                <th className="py-2 pr-3 font-medium">
                  {t("utilityReadings.date")}
                </th>
                <th className="px-3 py-2 font-medium">
                  {t("common.fields.type")}
                </th>
                <th className="px-3 py-2 font-medium">
                  {t("utilityReadings.service")}
                </th>
                <th className="px-3 py-2 text-right font-medium">
                  {t("utilityReadings.previousToCurrent")}
                </th>
                <th className="px-3 py-2 text-right font-medium">
                  {t("utilityReadings.usage")}
                </th>
                <th className="py-2 pl-3 font-medium">
                  {t("utilityReadings.invoice")}
                </th>
              </tr>
            </thead>
            <tbody>
              {readings.map((reading) => (
                <tr
                  key={reading.id}
                  className="border-b border-gray-100 last:border-0 dark:border-white/5"
                >
                  <td className="py-2.5 pr-3 text-gray-800 dark:text-white/90">
                    <span className="inline-flex items-center gap-1.5">
                      {formatDate(reading.readOn, DateStyle.Date)}
                      {reading.imageUrl && (
                        <button
                          type="button"
                          aria-label={t("utilityReadings.viewPhoto", {
                            service: reading.serviceName,
                          })}
                          onClick={() => setPhoto(reading)}
                          className="hover:text-brand-500 cursor-pointer text-gray-400"
                        >
                          <ImageIcon className="h-4 w-4" aria-hidden />
                        </button>
                      )}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-gray-800 dark:text-white/90">
                    {formatReadingType(reading, t)}
                  </td>
                  <td className="px-3 py-2.5 text-gray-800 dark:text-white/90">
                    {reading.serviceName}
                  </td>
                  <td className="px-3 py-2.5 text-right text-gray-500 tabular-nums dark:text-gray-400">
                    {formatMeterValue(reading.previousValue)} →{" "}
                    <span className="text-gray-800 dark:text-white/90">
                      {formatMeterValue(reading.currentValue)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right text-gray-800 tabular-nums dark:text-white/90">
                    {reading.consumption === null
                      ? "—"
                      : `${formatMeterValue(reading.consumption)} ${reading.unit}`}
                  </td>
                  <td className="py-2.5 pl-3">
                    {reading.invoiceId ? (
                      <Link
                        href={ROUTES.invoiceDetail(reading.invoiceId)}
                        className={linkClassName}
                      >
                        {reading.invoiceNumber}
                      </Link>
                    ) : (
                      <Badge size="sm" color="light">
                        {t("utilityReadings.notInvoiced")}
                      </Badge>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && data.totalPages > 1 && (
        <div className="mt-4 flex justify-end">
          <Pagination
            currentPage={data.page}
            totalPages={data.totalPages}
            onPageChange={setPage}
          />
        </div>
      )}

      {photo?.imageUrl && (
        <ImageViewer
          images={[
            {
              url: photo.imageUrl,
              alt: t("utilityReadings.photoAlt", {
                service: photo.serviceName,
                date: formatDate(photo.readOn, DateStyle.Date),
              }),
            },
          ]}
          title={`${photo.serviceName} · ${formatDate(photo.readOn, DateStyle.Date)}`}
          onClose={() => setPhoto(null)}
        />
      )}
    </Card>
  );
};
