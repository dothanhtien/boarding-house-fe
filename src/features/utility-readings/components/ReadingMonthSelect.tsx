import dayjs from "dayjs";
import React, { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Select } from "@/components/form/Select";
import {
  getCurrentReadingMonth,
  getReadingMonthOptions,
} from "@/features/utility-readings/utils";

interface ReadingMonthSelectProps {
  id?: string;
  value: string;
  onChange: (month: string) => void;
  className?: string;
}

export const ReadingMonthSelect: React.FC<ReadingMonthSelectProps> = ({
  id,
  value,
  onChange,
  className,
}) => {
  const t = useTranslations();

  const currentMonth = getCurrentReadingMonth();
  const options = useMemo(
    () => getReadingMonthOptions(t, dayjs.utc(`${currentMonth}-01`)),
    [currentMonth, t],
  );

  return (
    <Select
      id={id}
      className={className}
      options={options}
      placeholder={t("utilityReadings.selectMonth")}
      value={value}
      onChange={(month) => month && onChange(month)}
    />
  );
};
