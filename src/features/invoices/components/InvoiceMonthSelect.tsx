import React, { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Select } from "@/components/form/Select";
import { getInvoiceMonthOptions } from "@/features/invoices/utils";
import { getCurrentUtcMonth } from "@/utils/month";

interface InvoiceMonthSelectProps {
  id?: string;
  value: string;
  onChange: (month: string) => void;
  placeholder?: string;
  allowEmpty?: boolean;
  lookback?: number;
  className?: string;
  error?: boolean;
  disabled?: boolean;
}

export const InvoiceMonthSelect: React.FC<InvoiceMonthSelectProps> = ({
  id,
  value,
  onChange,
  placeholder,
  allowEmpty = false,
  lookback,
  className,
  error,
  disabled,
}) => {
  const t = useTranslations("invoices");
  const currentMonth = getCurrentUtcMonth();
  const options = useMemo(
    () => getInvoiceMonthOptions(lookback),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lookback, currentMonth],
  );

  return (
    <Select
      id={id}
      className={className}
      options={options}
      placeholder={placeholder ?? t("selectMonth")}
      value={value}
      error={error}
      disabled={disabled}
      onChange={(month) => {
        if (month || allowEmpty) onChange(month);
      }}
    />
  );
};
