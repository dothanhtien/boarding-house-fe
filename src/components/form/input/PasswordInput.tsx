"use client";

import React, { forwardRef, useState } from "react";
import { useTranslations } from "next-intl";
import { EyeCloseIcon, EyeIcon } from "@/icons";
import Input from "./InputField";

type PasswordInputProps = Omit<React.ComponentProps<typeof Input>, "type">;

const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ className = "", disabled, ...props }, ref) => {
    const t = useTranslations("common");
    const [isVisible, setIsVisible] = useState(false);

    return (
      <div className="relative">
        <Input
          ref={ref}
          type={isVisible ? "text" : "password"}
          className={`pr-12 ${className}`}
          disabled={disabled}
          {...props}
        />
        <button
          type="button"
          aria-label={isVisible ? t("hidePassword") : t("showPassword")}
          aria-pressed={isVisible}
          disabled={disabled}
          onClick={() => setIsVisible((value) => !value)}
          className="absolute top-[22px] right-4 z-30 -translate-y-1/2 cursor-pointer disabled:cursor-not-allowed"
        >
          {isVisible ? (
            <EyeIcon className="fill-gray-500 dark:fill-gray-400" />
          ) : (
            <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400" />
          )}
        </button>
      </div>
    );
  },
);

PasswordInput.displayName = "PasswordInput";

export { PasswordInput };
