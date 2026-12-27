import React from "react";

interface PortalPageHeaderProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  back?: React.ReactNode;
  aside?: React.ReactNode;
}

export const PortalPageHeader: React.FC<PortalPageHeaderProps> = ({
  title,
  subtitle,
  back,
  aside,
}) => (
  <div className="mb-4 md:mb-6">
    {back}
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-xl font-semibold text-gray-800 dark:text-white/90">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {subtitle}
          </p>
        )}
      </div>
      {aside}
    </div>
  </div>
);
