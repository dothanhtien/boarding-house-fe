import React from "react";
import { useTranslations } from "next-intl";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import { INVOICE_FILTER_MONTH_LOOKBACK } from "@/features/invoices/constants";
import { usePropertyLookup } from "@/features/properties/queries";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { InvoiceMonthSelect } from "./InvoiceMonthSelect";

interface PropertyMonthFieldsProps {
  idPrefix: string;
  propertyId: string;
  month: string;
  disabled: boolean;
  onPropertyChange: (propertyId: string) => void;
  onMonthChange: (month: string) => void;
}

export const PropertyMonthFields: React.FC<PropertyMonthFieldsProps> = ({
  idPrefix,
  propertyId,
  month,
  disabled,
  onPropertyChange,
  onMonthChange,
}) => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const { data: properties = [], isLoading, error } = usePropertyLookup();

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <div>
        <Label htmlFor={`${idPrefix}Property`}>
          {t("common.fields.property")}
        </Label>
        <Select
          id={`${idPrefix}Property`}
          options={properties.map((property) => ({
            value: property.id,
            label: property.name,
          }))}
          placeholder={
            isLoading
              ? t("common.loading")
              : t("invoices.generate.selectProperty")
          }
          value={propertyId}
          disabled={disabled || isLoading}
          onChange={onPropertyChange}
        />
        {error && (
          <p className="text-error-500 mt-1.5 text-sm">
            {localizeApiError(error).message}
          </p>
        )}
      </div>
      <div>
        <Label htmlFor={`${idPrefix}Month`}>{t("invoices.billingMonth")}</Label>
        <InvoiceMonthSelect
          id={`${idPrefix}Month`}
          lookback={INVOICE_FILTER_MONTH_LOOKBACK}
          value={month}
          disabled={disabled}
          onChange={onMonthChange}
        />
      </div>
    </div>
  );
};
