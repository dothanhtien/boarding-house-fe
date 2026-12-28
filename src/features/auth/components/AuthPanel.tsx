import React from "react";

interface AuthPanelProps {
  title: string;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  children?: React.ReactNode;
}

export const AuthPanel: React.FC<AuthPanelProps> = ({
  title,
  description,
  icon,
  children,
}) => (
  <div className="no-scrollbar flex w-full flex-1 flex-col overflow-y-auto lg:w-1/2">
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-6">
      <div className="mb-5 sm:mb-8">
        {icon && <div className="mb-4">{icon}</div>}
        <h1 className="text-title-sm sm:text-title-md mb-2 font-semibold text-gray-800 dark:text-white/90">
          {title}
        </h1>
        {description && (
          <div className="text-sm wrap-anywhere text-gray-500 dark:text-gray-400">
            {description}
          </div>
        )}
      </div>
      {children}
    </div>
  </div>
);
