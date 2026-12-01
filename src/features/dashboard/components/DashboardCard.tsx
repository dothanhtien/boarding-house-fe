import React from "react";
import Link from "next/link";

export const dashboardLinkClassName =
  "text-brand-500 hover:text-brand-600 text-sm font-medium hover:underline";

interface DashboardCardProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: { label: string; href: string };
  toolbar?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const DashboardCard: React.FC<DashboardCardProps> = ({
  title,
  subtitle,
  action,
  toolbar,
  children,
  className = "",
}) => (
  <section
    className={`rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/3 ${className}`}
  >
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h3 className="text-base font-semibold text-gray-800 dark:text-white/90">
          {title}
        </h3>
        {subtitle && (
          <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
            {subtitle}
          </p>
        )}
      </div>
      {toolbar}
      {action && (
        <Link
          href={action.href}
          className={`${dashboardLinkClassName} shrink-0`}
        >
          {action.label}
        </Link>
      )}
    </div>
    {children}
  </section>
);

interface DashboardMetricProps {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  href?: string;
  tone?: "default" | "success" | "warning" | "error";
}

const TONE_CLASSES: Record<
  NonNullable<DashboardMetricProps["tone"]>,
  string
> = {
  default: "text-gray-800 dark:text-white/90",
  success: "text-success-600 dark:text-success-500",
  warning: "text-warning-600 dark:text-orange-400",
  error: "text-error-600 dark:text-error-500",
};

export const DashboardMetric: React.FC<DashboardMetricProps> = ({
  label,
  value,
  hint,
  href,
  tone = "default",
}) => {
  const content = (
    <>
      <p className="text-theme-sm text-gray-500 dark:text-gray-400">{label}</p>
      <p className={`mt-1 text-lg font-semibold ${TONE_CLASSES[tone]}`}>
        {value}
      </p>
      {hint && (
        <p className="text-theme-xs mt-0.5 text-gray-500 dark:text-gray-400">
          {hint}
        </p>
      )}
    </>
  );

  if (!href) return <div>{content}</div>;

  return (
    <Link
      href={href}
      className="-m-2 block rounded-lg p-2 transition hover:bg-gray-50 dark:hover:bg-white/5"
    >
      {content}
    </Link>
  );
};

interface ProgressBarProps {
  value: number;
  label: string;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  label,
  className = "bg-success-500",
}) => (
  <div
    role="progressbar"
    aria-label={label}
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={Math.round(value * 100)}
    className="h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800"
  >
    <div
      className={`h-full rounded-full ${className}`}
      style={{ width: `${Math.min(Math.max(value, 0), 1) * 100}%` }}
    />
  </div>
);
