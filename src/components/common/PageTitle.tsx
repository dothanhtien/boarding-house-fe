import React from "react";

interface PageTitleProps {
  title: string;
}

export const PageTitle: React.FC<PageTitleProps> = ({ title }) => {
  return (
    <h2 className="mb-6 text-xl font-semibold text-gray-800 dark:text-white/90">
      {title}
    </h2>
  );
};
