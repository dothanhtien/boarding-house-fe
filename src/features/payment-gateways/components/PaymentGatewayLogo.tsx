import React from "react";
import { MoMoLogo, VnPayLogo } from "@/icons";
import { PaymentGateway } from "../constants";

export type LogoSize = "sm" | "md";

interface PaymentGatewayLogoProps {
  gateway: PaymentGateway;
  size?: LogoSize;
  className?: string;
}

export const TILE_CLASSES: Record<LogoSize, string> = {
  sm: "h-5 w-5 rounded",
  md: "h-10 w-10 rounded-lg",
};

const PADDED_TILE_CLASSES: Record<LogoSize, string> = {
  sm: "p-0.5",
  md: "border border-gray-200 p-1.5 dark:border-gray-700",
};

export const PaymentGatewayLogo: React.FC<PaymentGatewayLogoProps> = ({
  gateway,
  size = "md",
  className = "",
}) => {
  if (gateway === PaymentGateway.Momo) {
    return (
      <MoMoLogo
        className={`shrink-0 ${TILE_CLASSES[size]} ${className}`}
        aria-hidden
      />
    );
  }

  return (
    <span
      className={`flex shrink-0 items-center justify-center bg-white ${TILE_CLASSES[size]} ${PADDED_TILE_CLASSES[size]} ${className}`}
    >
      <VnPayLogo className="h-full w-full" aria-hidden />
    </span>
  );
};
