"use client";

import React, { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { SearchableSelect } from "@/components/form/SearchableSelect";
import { useVietQrBanks } from "@/features/vietqr/queries";
import { formatBankOption } from "@/features/vietqr/utils";

interface BankSelectFieldProps {
  id?: string;
  value: string;
  onChange: (bin: string) => void;
  error?: boolean;
}

export const BankSelectField: React.FC<BankSelectFieldProps> = ({
  id,
  value,
  onChange,
  error,
}) => {
  const t = useTranslations("vietqr");
  const [search, setSearch] = useState("");
  const { data: banks = [], isLoading } = useVietQrBanks();

  const options = useMemo(() => {
    const term = search.toLowerCase();
    const matches = banks
      .filter(
        (bank) =>
          !term ||
          bank.shortName.toLowerCase().includes(term) ||
          bank.code.toLowerCase().includes(term),
      )
      .map((bank) => ({ value: bank.bin, label: formatBankOption(bank) }));
    return term ? matches : [{ value: "", label: t("notSet") }, ...matches];
  }, [banks, search, t]);

  const selected = banks.find((bank) => bank.bin === value);

  return (
    <SearchableSelect
      id={id}
      options={options}
      value={value}
      valueLabel={
        selected ? formatBankOption(selected) : value ? value : undefined
      }
      onChange={onChange}
      onSearchChange={setSearch}
      debounceMs={0}
      placeholder={t("notSet")}
      searchPlaceholder={t("searchBank")}
      isLoading={isLoading}
      emptyMessage={t("noBanks")}
      error={error}
    />
  );
};
