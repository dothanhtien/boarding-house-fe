"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Landmark, ReceiptText, SquarePen, TriangleAlert } from "lucide-react";
import { useFormatDate } from "@/hooks/useFormatDate";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import type { Locale } from "@/i18n/config";
import type { AppTranslator } from "@/i18n/translator";
import { Skeleton, SkeletonRegion } from "@/components/ui/skeleton";
import { useModal } from "@/hooks/useModal";
import { useOrganizationSettings } from "../queries";
import { formatPercent } from "@/utils/number";
import { formatCurrency } from "@/utils/currency";
import { OrganizationSettingsEditModal } from "./OrganizationSettingsEditModal";
import { useVietQrBanks } from "@/features/vietqr/queries";
import { formatBankOption } from "@/features/vietqr/utils";
import type { OrganizationSettings } from "../types";
import { Card } from "@/components/ui/card";

interface OrganizationSettingsCardProps {
  organizationId: string;
  canEdit: boolean;
}

const DetailRow: React.FC<{ label: string; children: React.ReactNode }> = ({
  label,
  children,
}) => (
  <div className="flex items-start justify-between gap-4 py-3">
    <dt className="text-sm text-gray-500 dark:text-gray-400">{label}</dt>
    <dd className="text-right text-sm font-medium wrap-break-word text-gray-800 dark:text-white/90">
      {children ?? "—"}
    </dd>
  </div>
);

const SettingsSection: React.FC<{
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}> = ({ icon, title, children }) => (
  <div className="rounded-xl border border-gray-100 px-4 pt-4 pb-1 dark:border-gray-800">
    <div className="mb-1 flex items-center gap-2 text-gray-700 dark:text-gray-300">
      {icon}
      <h5 className="text-sm font-semibold">{title}</h5>
    </div>
    {children}
  </div>
);

const SettingsSkeleton: React.FC = () => (
  <SkeletonRegion className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
    {Array.from({ length: 2 }).map((_, sectionIndex) => (
      <div
        key={sectionIndex}
        className="rounded-xl border border-gray-100 px-4 pt-4 pb-1 dark:border-gray-800"
      >
        <Skeleton className="mb-1 h-4 w-24" />
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {Array.from({ length: 4 }).map((_, rowIndex) => (
            <div
              key={rowIndex}
              className="flex items-center justify-between gap-4 py-3"
            >
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </div>
      </div>
    ))}
  </SkeletonRegion>
);

const formatLateFee = (
  settings: OrganizationSettings,
  t: AppTranslator,
  locale: Locale,
) => {
  if (settings.lateFeeValue === null) return null;
  const amount =
    settings.lateFeeType === "percent"
      ? formatPercent(settings.lateFeeValue / 100, locale, 2)
      : formatCurrency(settings.lateFeeValue, { currency: settings.currency });
  const typeLabel = settings.lateFeeType
    ? t(`billingSettings.lateFeeType.${settings.lateFeeType}`)
    : null;
  return (
    <>
      {amount}
      {typeLabel && (
        <span className="ml-1.5 font-normal text-gray-500 dark:text-gray-400">
          ({typeLabel.toLowerCase()})
        </span>
      )}
    </>
  );
};

const BillingSection: React.FC<{ settings: OrganizationSettings }> = ({
  settings,
}) => {
  const t = useTranslations();
  const locale = useLocale();

  return (
    <SettingsSection
      icon={<ReceiptText className="h-4 w-4" aria-hidden />}
      title={t("organizations.settings.billing")}
    >
      <dl className="divide-y divide-gray-100 dark:divide-gray-800">
        <DetailRow label={t("organizations.settings.currency")}>
          {settings.currency}
        </DetailRow>
        <DetailRow label={t("billingSettings.defaultBillingDay")}>
          {settings.defaultBillingDay !== null
            ? t("organizations.settings.billingDayValue", {
                day: settings.defaultBillingDay,
              })
            : null}
        </DetailRow>
        <DetailRow label={t("billingSettings.lateFee")}>
          {formatLateFee(settings, t, locale)}
        </DetailRow>
        <DetailRow label={t("organizations.settings.gracePeriod")}>
          {settings.lateFeeGraceDays !== null
            ? t("organizations.settings.graceDaysValue", {
                count: settings.lateFeeGraceDays,
              })
            : null}
        </DetailRow>
        <DetailRow label={t("organizations.settings.vatRate")}>
          {settings.vatRate !== null
            ? formatPercent(settings.vatRate / 100, locale, 2)
            : null}
        </DetailRow>
        <DetailRow label={t("organizations.settings.autoGenerate")}>
          {settings.autoGenerateInvoices ? t("common.on") : t("common.off")}
        </DetailRow>
        <DetailRow label={t("organizations.settings.autoSend")}>
          {settings.autoSendInvoices ? t("common.on") : t("common.off")}
        </DetailRow>
        <DetailRow label={t("organizations.settings.reminder")}>
          {settings.invoiceReminderDaysBefore
            ? t("organizations.settings.reminderValue", {
                count: settings.invoiceReminderDaysBefore,
              })
            : t("common.off")}
        </DetailRow>
      </dl>
    </SettingsSection>
  );
};

const PaymentAccountSection: React.FC<{ settings: OrganizationSettings }> = ({
  settings,
}) => {
  const t = useTranslations("organizations");
  const { data: banks } = useVietQrBanks();
  const isConfigured = !!settings.bankBin && !!settings.bankAccountNumber;
  const bank = banks?.find((item) => item.bin === settings.bankBin);

  return (
    <SettingsSection
      icon={<Landmark className="h-4 w-4" aria-hidden />}
      title={t("settings.paymentAccount")}
    >
      {isConfigured ? (
        <dl className="divide-y divide-gray-100 dark:divide-gray-800">
          <DetailRow label={t("settings.bank")}>
            {bank ? formatBankOption(bank) : settings.bankBin}
          </DetailRow>
          <DetailRow label={t("settings.accountNumber")}>
            <span className="font-mono tracking-wide">
              {settings.bankAccountNumber}
            </span>
          </DetailRow>
          <DetailRow label={t("settings.accountHolder")}>
            {settings.bankAccountName}
          </DetailRow>
          <DetailRow label={t("settings.bankNameBranch")}>
            {settings.bankName}
          </DetailRow>
        </dl>
      ) : (
        <div className="border-warning-500/30 bg-warning-50 dark:bg-warning-500/10 my-3 flex items-start gap-3 rounded-lg border px-4 py-3">
          <TriangleAlert
            className="text-warning-500 mt-0.5 h-4 w-4 shrink-0"
            aria-hidden
          />
          <div>
            <p className="text-sm font-medium text-gray-800 dark:text-white/90">
              {t("settings.notConfigured")}
            </p>
            <p className="mt-0.5 text-sm text-gray-600 dark:text-gray-400">
              {t("settings.notConfiguredHint")}
            </p>
          </div>
        </div>
      )}
    </SettingsSection>
  );
};

export const OrganizationSettingsCard: React.FC<
  OrganizationSettingsCardProps
> = ({ organizationId, canEdit }) => {
  const t = useTranslations();
  const formatDate = useFormatDate();
  const localizeApiError = useLocalizeApiError();
  const {
    data: settings,
    isLoading,
    error,
  } = useOrganizationSettings(organizationId);
  const { isOpen, openModal, closeModal } = useModal();

  return (
    <Card as="section">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            {t("organizations.settings.title")}
          </h4>
          {settings && (
            <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
              {t("organizations.settings.hint", {
                date: formatDate(settings.updatedAt),
              })}
            </p>
          )}
        </div>

        {settings && canEdit && (
          <button
            type="button"
            onClick={openModal}
            className="shadow-theme-xs inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 hover:text-gray-800 sm:w-auto dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/3 dark:hover:text-gray-200"
          >
            <SquarePen className="h-4 w-4" aria-hidden />
            {t("common.actions.edit")}
          </button>
        )}
      </div>

      {isLoading && <SettingsSkeleton />}

      {error && !isLoading && (
        <p className="text-error-500 text-sm">
          {localizeApiError(error).message}
        </p>
      )}

      {settings && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
          <BillingSection settings={settings} />
          <PaymentAccountSection settings={settings} />
        </div>
      )}

      {settings && canEdit && (
        <OrganizationSettingsEditModal
          organizationId={organizationId}
          settings={settings}
          isOpen={isOpen}
          onClose={closeModal}
        />
      )}
    </Card>
  );
};
