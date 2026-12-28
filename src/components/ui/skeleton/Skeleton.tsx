import React from "react";
import { useTranslations } from "next-intl";

interface SkeletonProps {
  className?: string;
  inline?: boolean;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className = "",
  inline = false,
}) => (
  <span
    aria-hidden="true"
    className={`${inline ? "inline-block align-middle" : "block"} animate-pulse rounded bg-gray-200 dark:bg-gray-700 ${className}`}
  />
);

interface SkeletonStatusProps {
  label?: string;
}

export const SkeletonStatus: React.FC<SkeletonStatusProps> = ({ label }) => {
  const t = useTranslations("common");

  return (
    <span role="status" className="sr-only">
      {label ?? t("loading")}
    </span>
  );
};

interface SkeletonRegionProps {
  children: React.ReactNode;
  label?: string;
  className?: string;
}

export const SkeletonRegion: React.FC<SkeletonRegionProps> = ({
  children,
  label,
  className,
}) => (
  <div aria-busy="true" className={className}>
    <SkeletonStatus label={label} />
    {children}
  </div>
);
