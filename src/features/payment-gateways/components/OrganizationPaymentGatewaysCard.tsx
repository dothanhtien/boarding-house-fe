"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Settings2, SquarePen } from "lucide-react";
import { useFormatDate } from "@/hooks/useFormatDate";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import Badge from "@/components/ui/badge/Badge";
import { SkeletonList } from "@/components/ui/skeleton";
import {
  PAYMENT_GATEWAY_LABELS,
  PAYMENT_GATEWAYS,
  type PaymentGateway,
} from "../constants";
import { useOrganizationPaymentGateways } from "../queries";
import type { OrganizationPaymentGateway } from "../types";
import { PaymentGatewayEditModal } from "./PaymentGatewayEditModal";
import { PaymentGatewayLogo } from "./PaymentGatewayLogo";
import { Card } from "@/components/ui/card";

interface OrganizationPaymentGatewaysCardProps {
  organizationId: string;
  canEdit: boolean;
}

const GatewayStatusBadge: React.FC<{
  account: OrganizationPaymentGateway | undefined;
}> = ({ account }) => {
  const t = useTranslations();

  if (!account) {
    return (
      <Badge size="sm" color="light">
        {t("paymentGateways.notConfigured")}
      </Badge>
    );
  }
  return account.isActive ? (
    <Badge size="sm" color="success">
      {t("common.active")}
    </Badge>
  ) : (
    <Badge size="sm" color="warning">
      {t("common.inactive")}
    </Badge>
  );
};

const renderCode = (chunks: React.ReactNode) => (
  <span className="font-mono tracking-wide text-gray-700 dark:text-gray-300">
    {chunks}
  </span>
);

const GatewayRow: React.FC<{
  gateway: PaymentGateway;
  account: OrganizationPaymentGateway | undefined;
  onEdit?: () => void;
}> = ({ gateway, account, onEdit }) => {
  const t = useTranslations();
  const formatDate = useFormatDate();

  return (
    <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <PaymentGatewayLogo gateway={gateway} />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-gray-800 dark:text-white/90">
              {PAYMENT_GATEWAY_LABELS[gateway]}
            </p>
            <GatewayStatusBadge account={account} />
          </div>
          {account ? (
            <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
              {t.rich("paymentGateways.accountMerchantCode", {
                value: account.merchantCode,
                code: renderCode,
              })}
              {account.accessKey && (
                <>
                  {" "}
                  {t.rich("paymentGateways.accountAccessKey", {
                    value: account.accessKey,
                    code: renderCode,
                  })}
                </>
              )}{" "}
              {t("paymentGateways.accountUpdated", {
                date: formatDate(account.updatedAt ?? account.createdAt),
              })}
            </p>
          ) : (
            <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
              {onEdit
                ? t("paymentGateways.addAccount")
                : t("paymentGateways.notSetUp")}
            </p>
          )}
        </div>
      </div>

      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          className="shadow-theme-xs inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 hover:text-gray-800 sm:w-auto dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/3 dark:hover:text-gray-200"
        >
          {account ? (
            <SquarePen className="h-4 w-4" aria-hidden />
          ) : (
            <Settings2 className="h-4 w-4" aria-hidden />
          )}
          {account ? t("common.actions.edit") : t("paymentGateways.configure")}
        </button>
      )}
    </li>
  );
};

export const OrganizationPaymentGatewaysCard: React.FC<
  OrganizationPaymentGatewaysCardProps
> = ({ organizationId, canEdit }) => {
  const t = useTranslations("paymentGateways");
  const localizeApiError = useLocalizeApiError();
  const {
    data: accounts,
    isLoading,
    error,
  } = useOrganizationPaymentGateways(organizationId);
  const [editingGateway, setEditingGateway] = useState<PaymentGateway | null>(
    null,
  );

  const findAccount = (gateway: PaymentGateway) =>
    accounts?.find((item) => item.gateway === gateway);

  return (
    <Card as="section">
      <div className="mb-1">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          {t("title")}
        </h4>
        <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
          {t("hint")}
        </p>
      </div>

      {isLoading && (
        <SkeletonList rows={PAYMENT_GATEWAYS.length} variant="divided" />
      )}

      {error && !isLoading && (
        <p className="text-error-500 mt-4 text-sm">
          {localizeApiError(error).message}
        </p>
      )}

      {accounts && (
        <ul className="divide-y divide-gray-100 dark:divide-gray-800">
          {PAYMENT_GATEWAYS.map((gateway) => (
            <GatewayRow
              key={gateway}
              gateway={gateway}
              account={findAccount(gateway)}
              onEdit={canEdit ? () => setEditingGateway(gateway) : undefined}
            />
          ))}
        </ul>
      )}

      {canEdit && editingGateway && (
        <PaymentGatewayEditModal
          organizationId={organizationId}
          gateway={editingGateway}
          account={findAccount(editingGateway)}
          isOpen
          onClose={() => setEditingGateway(null)}
        />
      )}
    </Card>
  );
};
