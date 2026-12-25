import { useEffect, useRef } from "react";
import { useLocale } from "next-intl";
import type {
  FieldErrors,
  FieldValues,
  Path,
  UseFormTrigger,
} from "react-hook-form";

interface RevalidateOptions<T extends FieldValues> {
  errors: FieldErrors<T>;
  trigger: UseFormTrigger<T>;
}

export function useRevalidateOnLocaleChange<T extends FieldValues>({
  errors,
  trigger,
}: RevalidateOptions<T>) {
  const locale = useLocale();
  const validatedLocale = useRef(locale);

  useEffect(() => {
    if (validatedLocale.current === locale) return;
    validatedLocale.current = locale;

    const fields = (Object.keys(errors) as Path<T>[]).filter(
      (field) => errors[field]?.type,
    );
    if (fields.length > 0) void trigger(fields);
  }, [locale, errors, trigger]);
}
