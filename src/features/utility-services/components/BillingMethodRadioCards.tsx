import React from "react";
import { useTranslations } from "next-intl";
import { UtilityBillingMethod } from "@/features/utility-services/constants";

interface BillingMethodRadioCardsProps {
  name: string;
  value: UtilityBillingMethod | "";
  onChange: (value: UtilityBillingMethod) => void;
  onBlur?: () => void;
  error?: boolean;
  disabled?: boolean;
}

export const BillingMethodRadioCards: React.FC<
  BillingMethodRadioCardsProps
> = ({ name, value, onChange, onBlur, error = false, disabled = false }) => {
  const t = useTranslations("utilityServices");

  return (
    <div
      role="radiogroup"
      aria-invalid={error}
      className="grid grid-cols-1 gap-3 sm:grid-cols-3"
    >
      {Object.values(UtilityBillingMethod).map((option) => {
        const isChecked = option === value;
        return (
          <label
            key={option}
            className={`flex cursor-pointer flex-col gap-1 rounded-lg border px-4 py-3 transition has-focus-visible:ring-3 ${
              isChecked
                ? "border-brand-500 bg-brand-50 ring-brand-500/20 dark:bg-brand-500/10"
                : error
                  ? "border-error-500 ring-error-500/10"
                  : "ring-brand-500/10 border-gray-300 hover:border-gray-400 dark:border-gray-700 dark:hover:border-gray-600"
            } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
          >
            <input
              type="radio"
              name={name}
              value={option}
              checked={isChecked}
              disabled={disabled}
              onChange={() => onChange(option)}
              onBlur={onBlur}
              className="sr-only"
            />
            <span
              className={`text-sm font-medium ${
                isChecked
                  ? "text-brand-500 dark:text-brand-400"
                  : "text-gray-800 dark:text-white/90"
              }`}
            >
              {t(`billingMethod.${option}`)}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {t(`billingMethodHint.${option}`)}
            </span>
          </label>
        );
      })}
    </div>
  );
};
