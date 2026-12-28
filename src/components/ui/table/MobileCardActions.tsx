import React, { ReactNode } from "react";

type MobileCardActionVariant = "primary" | "danger";

const VARIANT_CLASSES: Record<MobileCardActionVariant, string> = {
  primary: "text-brand-500",
  danger: "text-error-500",
};

export const mobileCardActionClassName = (variant: MobileCardActionVariant) =>
  `text-theme-sm inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-gray-200 font-medium dark:border-gray-700 ${VARIANT_CLASSES[variant]}`;

interface MobileCardActionsProps {
  children: ReactNode;
}

export const MobileCardActions: React.FC<MobileCardActionsProps> = ({
  children,
}) => (
  <div className="flex gap-2 border-t border-gray-100 pt-3 dark:border-white/5">
    {children}
  </div>
);
