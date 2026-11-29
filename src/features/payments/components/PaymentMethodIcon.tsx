import React from "react";
import { Banknote, Landmark, Wallet, type LucideIcon } from "lucide-react";
import {
  PaymentGatewayLogo,
  TILE_CLASSES,
  type LogoSize,
} from "@/features/payment-gateways/components/PaymentGatewayLogo";
import { gatewayOfPaymentMethod } from "@/features/payment-gateways/utils";
import { PaymentMethod } from "../constants";

interface PaymentMethodIconProps {
  method: PaymentMethod;
  size?: LogoSize;
  className?: string;
}

const FALLBACK_ICONS: Record<PaymentMethod, LucideIcon> = {
  [PaymentMethod.Cash]: Banknote,
  [PaymentMethod.BankTransfer]: Landmark,
  [PaymentMethod.Momo]: Wallet,
  [PaymentMethod.ZaloPay]: Wallet,
  [PaymentMethod.VnPay]: Wallet,
};

const ICON_CLASSES: Record<LogoSize, string> = {
  sm: "h-3.5 w-3.5",
  md: "h-5 w-5",
};

export const PaymentMethodIcon: React.FC<PaymentMethodIconProps> = ({
  method,
  size = "md",
  className = "",
}) => {
  const gateway = gatewayOfPaymentMethod(method);
  if (gateway) {
    return (
      <PaymentGatewayLogo gateway={gateway} size={size} className={className} />
    );
  }

  const Icon = FALLBACK_ICONS[method];
  return (
    <span
      className={`flex shrink-0 items-center justify-center bg-gray-100 text-gray-600 dark:bg-white/5 dark:text-gray-300 ${TILE_CLASSES[size]} ${className}`}
    >
      <Icon className={ICON_CLASSES[size]} aria-hidden />
    </span>
  );
};
