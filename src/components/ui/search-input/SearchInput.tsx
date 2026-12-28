"use client";

import React, { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import Input from "@/components/form/input/InputField";

interface SearchInputProps {
  value: string;
  onSearchChange: (search: string) => void;
  placeholder?: string;
  debounceMs?: number;
  className?: string;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onSearchChange,
  placeholder,
  debounceMs = 400,
  className = "w-full sm:max-w-xs",
}) => {
  const t = useTranslations("ui");
  const [syncedValue, setSyncedValue] = useState(value);
  const [reportedValue, setReportedValue] = useState(value);
  const [inputKey, setInputKey] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (value !== syncedValue) {
    setSyncedValue(value);
    if (value !== reportedValue) {
      setReportedValue(value);
      setInputKey((key) => key + 1);
    }
  }

  const cancelPending = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
  };

  useEffect(() => cancelPending, [inputKey]);

  const report = (input: string) => {
    cancelPending();
    const search = input.trim();
    setReportedValue(search);
    onSearchChange(search);
  };

  return (
    <div className={className}>
      <Input
        key={inputKey}
        type="text"
        placeholder={placeholder ?? t("searchPlaceholder")}
        defaultValue={value}
        onChange={(event) => {
          const input = event.target.value;
          cancelPending();
          timerRef.current = setTimeout(() => report(input), debounceMs);
        }}
        onBlur={(event) => {
          if (timerRef.current) report(event.target.value);
        }}
      />
    </div>
  );
};
