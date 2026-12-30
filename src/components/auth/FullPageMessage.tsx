"use client";

import React from "react";
import Image from "next/image";
import GridShape from "@/components/common/GridShape";
import { useTheme } from "@/context/ThemeContext";

interface FullPageMessageProps {
  message: React.ReactNode;
  action: React.ReactNode;
}

export const FullPageMessage: React.FC<FullPageMessageProps> = ({
  message,
  action,
}) => {
  const { theme } = useTheme();

  return (
    <div className="relative z-1 flex min-h-screen flex-col items-center overflow-hidden p-6">
      <GridShape />
      <div className="m-auto w-full max-w-[242px] text-center sm:max-w-[472px]">
        <Image
          src={
            theme === "dark"
              ? "/images/error/403-dark.svg"
              : "/images/error/403.svg"
          }
          alt=""
          width={472}
          height={152}
        />
        <p className="mt-10 mb-6 text-base text-gray-700 sm:text-lg dark:text-gray-400">
          {message}
        </p>
        {action}
      </div>
    </div>
  );
};
