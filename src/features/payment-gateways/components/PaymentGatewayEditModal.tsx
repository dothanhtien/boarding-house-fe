"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import Form from "@/components/form/Form";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import Switch from "@/components/form/switch/Switch";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import type { ApiError } from "@/lib/axios";
import { applyApiFormErrors } from "@/utils/formErrors";
import { PAYMENT_GATEWAY_LABELS, PaymentGateway } from "../constants";
import { useUpsertOrganizationPaymentGateway } from "../mutations";
import { PaymentGatewayLogo } from "./PaymentGatewayLogo";
import {
  createPaymentGatewaySchema,
  type PaymentGatewayFormValues,
  toUpsertPaymentGatewayPayload,
} from "../schemas";
import type { OrganizationPaymentGateway } from "../types";
import { usesAccessKey } from "../utils";

/** What each gateway calls the merchant code in its own portal. */
const MERCHANT_CODE_PLACEHOLDERS: Record<PaymentGateway, string> = {
  [PaymentGateway.VnPay]: "TMN code",
  [PaymentGateway.Momo]: "Partner code",
};

interface PaymentGatewayEditModalProps {
  organizationId: string;
  gateway: PaymentGateway;
  account: OrganizationPaymentGateway | undefined;
  isOpen: boolean;
  onClose: () => void;
}

export const PaymentGatewayEditModal: React.FC<
  PaymentGatewayEditModalProps
> = ({ organizationId, gateway, account, isOpen, onClose }) => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const [generalError, setGeneralError] = useState<string | null>(null);
  const upsertMutation = useUpsertOrganizationPaymentGateway();
  const isNew = !account;
  const label = PAYMENT_GATEWAY_LABELS[gateway];
  const hasAccessKey = usesAccessKey(gateway);

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm<PaymentGatewayFormValues>({
    resolver: zodResolver(
      createPaymentGatewaySchema(
        {
          requireSecret: isNew,
          requireAccessKey: hasAccessKey,
        },
        t,
      ),
    ),
    defaultValues: {
      merchantCode: account?.merchantCode ?? "",
      accessKey: account?.accessKey ?? "",
      secret: "",
      isActive: account?.isActive ?? true,
    },
    mode: "all",
  });

  function handleClose() {
    if (upsertMutation.isPending) return;
    onClose();
  }

  function onSubmit(values: PaymentGatewayFormValues) {
    setGeneralError(null);

    upsertMutation.mutate(
      {
        organizationId,
        gateway,
        payload: toUpsertPaymentGatewayPayload(values, {
          includeAccessKey: hasAccessKey,
        }),
      },
      {
        onSuccess: () => {
          toast.success(t("paymentGateways.saved", { gateway: label }));
          onClose();
        },
        onError: (error: ApiError) => {
          applyApiFormErrors(
            localizeApiError(error),
            ["merchantCode", "accessKey", "secret", "isActive"],
            setError,
            setGeneralError,
          );
        },
      },
    );
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      className="m-4 max-w-[560px]"
      closeOnBackdropClick={false}
      labelledBy="paymentGatewayEditTitle"
    >
      <div className="relative flex max-h-[90vh] w-full max-w-[560px] flex-col rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900">
        <div className="mb-2 flex items-center gap-3">
          <PaymentGatewayLogo gateway={gateway} />
          <h4
            id="paymentGatewayEditTitle"
            className="text-2xl font-semibold text-gray-800 dark:text-white/90"
          >
            {isNew
              ? t("paymentGateways.configureTitle", { gateway: label })
              : t("common.actions.editItem", { name: label })}
          </h4>
        </div>
        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
          {t("paymentGateways.editHint", { gateway: label })}
        </p>

        <Form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          {generalError && (
            <p className="text-error-500 text-sm">{generalError}</p>
          )}

          <div>
            <Label htmlFor="merchantCode">
              {t("paymentGateways.merchantCode")}{" "}
              <span className="text-error-500">*</span>
            </Label>
            <Input
              id="merchantCode"
              type="text"
              placeholder={MERCHANT_CODE_PLACEHOLDERS[gateway]}
              error={!!errors.merchantCode}
              hint={errors.merchantCode?.message}
              {...register("merchantCode")}
            />
          </div>

          {hasAccessKey && (
            <div>
              <Label htmlFor="accessKey">
                {t("paymentGateways.accessKey")}{" "}
                <span className="text-error-500">*</span>
              </Label>
              <Input
                id="accessKey"
                type="text"
                autoComplete="off"
                error={!!errors.accessKey}
                hint={errors.accessKey?.message}
                {...register("accessKey")}
              />
            </div>
          )}

          <div>
            <Label htmlFor="secret">
              {t("paymentGateways.secretKey")}
              {isNew && <span className="text-error-500"> *</span>}
            </Label>
            <Input
              id="secret"
              type="password"
              autoComplete="new-password"
              placeholder={isNew ? undefined : "••••••••"}
              error={!!errors.secret}
              hint={
                errors.secret?.message ??
                (isNew
                  ? t("paymentGateways.secretHint")
                  : t("paymentGateways.secretKeepHint"))
              }
              {...register("secret")}
            />
          </div>

          <Controller
            name="isActive"
            control={control}
            render={({ field }) => (
              <Switch
                label={t("paymentGateways.acceptPayments")}
                checked={field.value}
                onChange={field.onChange}
              />
            )}
          />

          <div className="mt-2 flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={upsertMutation.isPending}
              onClick={handleClose}
            >
              {t("common.actions.cancel")}
            </Button>
            <Button disabled={upsertMutation.isPending}>
              {upsertMutation.isPending
                ? t("common.actions.saving")
                : t("common.actions.save")}
            </Button>
          </div>
        </Form>
      </div>
    </Modal>
  );
};
