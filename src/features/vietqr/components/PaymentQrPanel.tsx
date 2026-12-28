"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Copy, Download } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/button/Button";
import { Skeleton, SkeletonRegion } from "@/components/ui/skeleton";
import { downloadQrImage } from "@/features/vietqr/downloadQrImage";
import type { InvoicePaymentQr } from "@/features/vietqr/types";
import { QR_IMAGE_SIZE, useQrDataUrl } from "@/features/vietqr/useQrDataUrl";
import { formatCurrency } from "@/utils/currency";

type CopyField = "accountNumber" | "amount" | "transferContent";

interface QrInfoRowProps {
  label: string;
  value: string;
  display?: React.ReactNode;
  copyField?: CopyField;
}

const QrInfoRow: React.FC<QrInfoRowProps> = ({
  label,
  value,
  display,
  copyField,
}) => {
  const t = useTranslations("vietqr.copy");

  const copy = async (field: CopyField) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(t(`${field}.success`));
    } catch {
      toast.error(t(`${field}.failed`));
    }
  };

  return (
    <div className="flex items-center justify-between gap-3 py-1.5">
      <div className="min-w-0">
        <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
        <p className="truncate text-sm font-medium text-gray-800 dark:text-white/90">
          {display ?? value}
        </p>
      </div>
      {copyField && (
        <button
          type="button"
          aria-label={t(`${copyField}.action`)}
          onClick={() => copy(copyField)}
          className="hover:text-brand-500 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-500 transition dark:text-gray-400"
        >
          <Copy className="h-4 w-4" aria-hidden />
        </button>
      )}
    </div>
  );
};

export const PaymentQrPanelSkeleton: React.FC = () => (
  <SkeletonRegion className="flex flex-col gap-4">
    <div className="flex justify-center">
      <Skeleton className="aspect-square w-full max-w-[280px] rounded-lg" />
    </div>
    <div className="divide-y divide-gray-100 dark:divide-white/5">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="py-1.5">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="mt-1.5 h-4 w-36" />
        </div>
      ))}
    </div>
    <Skeleton className="h-9 w-full rounded-lg" />
  </SkeletonRegion>
);

interface PaymentQrPanelProps {
  qr: InvoicePaymentQr;
  notice?: React.ReactNode;
  action?: React.ReactNode;
}

export const PaymentQrPanel: React.FC<PaymentQrPanelProps> = ({
  qr,
  notice,
  action,
}) => {
  const t = useTranslations("vietqr");
  const { dataUrl, error } = useQrDataUrl(qr.payload);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-center">
        {dataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- data URL, nothing for next/image to optimize
          <img
            src={dataUrl}
            alt={t("imageAlt", { invoice: qr.invoiceNumber })}
            width={QR_IMAGE_SIZE}
            height={QR_IMAGE_SIZE}
            className="h-auto w-full max-w-[280px] rounded-lg border border-gray-200 dark:border-gray-800"
          />
        ) : error ? (
          <div
            className="flex aspect-square w-full max-w-[280px] items-center justify-center rounded-lg border border-dashed border-gray-300 text-sm text-gray-500 dark:border-gray-700"
            role="alert"
          >
            {t("drawFailed")}
          </div>
        ) : (
          <SkeletonRegion label={t("drawing")} className="w-full max-w-[280px]">
            <Skeleton className="aspect-square w-full rounded-lg" />
          </SkeletonRegion>
        )}
      </div>

      {notice}

      <div className="divide-y divide-gray-100 dark:divide-white/5">
        <QrInfoRow label={t("bank")} value={qr.bankShortName} />
        <QrInfoRow
          label={t("accountNumber")}
          value={qr.accountNumber}
          copyField="accountNumber"
        />
        {qr.accountName && (
          <QrInfoRow label={t("accountHolder")} value={qr.accountName} />
        )}
        <QrInfoRow
          label={t("amount")}
          value={String(qr.amount)}
          display={formatCurrency(qr.amount)}
          copyField="amount"
        />
        <QrInfoRow
          label={t("transferContent")}
          value={qr.transferContent}
          copyField="transferContent"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          type="button"
          size="sm"
          variant="outline"
          startIcon={<Download className="h-4 w-4" aria-hidden />}
          disabled={!dataUrl}
          onClick={() =>
            dataUrl &&
            downloadQrImage(
              qr,
              dataUrl,
              t("imageContent", { content: qr.transferContent }),
            )
          }
          className="flex-1"
        >
          {t("download")}
        </Button>
        {action}
      </div>
    </div>
  );
};
