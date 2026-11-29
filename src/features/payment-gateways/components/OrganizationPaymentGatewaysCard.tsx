"use client";

import React, { useState } from "react";
import { CreditCard, Settings2, SquarePen } from "lucide-react";
import Badge from "@/components/ui/badge/Badge";
import { formatDate } from "@/utils/date";
import {
  PAYMENT_GATEWAY_LABELS,
  PAYMENT_GATEWAYS,
  type PaymentGateway,
} from "../constants";
import { useOrganizationPaymentGateways } from "../queries";
import type { OrganizationPaymentGateway } from "../types";
import { PaymentGatewayEditModal } from "./PaymentGatewayEditModal";

interface OrganizationPaymentGatewaysCardProps {
  organizationId: string;
}

const GatewayStatusBadge: React.FC<{
  account: OrganizationPaymentGateway | undefined;
}> = ({ account }) => {
  if (!account) {
    return (
      <Badge size="sm" color="light">
        Not configured
      </Badge>
    );
  }
  return account.isActive ? (
    <Badge size="sm" color="success">
      Active
    </Badge>
  ) : (
    <Badge size="sm" color="warning">
      Inactive
    </Badge>
  );
};

const GatewayRow: React.FC<{
  gateway: PaymentGateway;
  account: OrganizationPaymentGateway | undefined;
  onEdit: () => void;
}> = ({ gateway, account, onEdit }) => (
  <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
    <div className="flex min-w-0 items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-600 dark:bg-white/5 dark:text-gray-300">
        <CreditCard className="h-5 w-5" aria-hidden />
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-gray-800 dark:text-white/90">
            {PAYMENT_GATEWAY_LABELS[gateway]}
          </p>
          <GatewayStatusBadge account={account} />
        </div>
        {account ? (
          <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
            Merchant code{" "}
            <span className="font-mono tracking-wide text-gray-700 dark:text-gray-300">
              {account.merchantCode}
            </span>
            {account.accessKey && (
              <>
                {" "}
                · Access key{" "}
                <span className="font-mono tracking-wide text-gray-700 dark:text-gray-300">
                  {account.accessKey}
                </span>
              </>
            )}{" "}
            · Updated {formatDate(account.updatedAt ?? account.createdAt)}
          </p>
        ) : (
          <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
            Add the merchant account to let tenants pay invoices online.
          </p>
        )}
      </div>
    </div>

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
      {account ? "Edit" : "Configure"}
    </button>
  </li>
);

export const OrganizationPaymentGatewaysCard: React.FC<
  OrganizationPaymentGatewaysCardProps
> = ({ organizationId }) => {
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
    <section className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/3">
      <div className="mb-1">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          Online payment gateways
        </h4>
        <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
          Tenants pay invoices online and the money goes straight to this
          organization&apos;s merchant account.
        </p>
      </div>

      {isLoading && (
        <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
          Loading...
        </p>
      )}

      {error && !isLoading && (
        <p className="text-error-500 mt-4 text-sm">{error.message}</p>
      )}

      {accounts && (
        <ul className="divide-y divide-gray-100 dark:divide-gray-800">
          {PAYMENT_GATEWAYS.map((gateway) => (
            <GatewayRow
              key={gateway}
              gateway={gateway}
              account={findAccount(gateway)}
              onEdit={() => setEditingGateway(gateway)}
            />
          ))}
        </ul>
      )}

      {editingGateway && (
        <PaymentGatewayEditModal
          organizationId={organizationId}
          gateway={editingGateway}
          account={findAccount(editingGateway)}
          isOpen
          onClose={() => setEditingGateway(null)}
        />
      )}
    </section>
  );
};
