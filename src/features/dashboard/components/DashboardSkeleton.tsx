import React from "react";
import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { Skeleton, SkeletonRegion } from "@/components/ui/skeleton";
import { DashboardStatTilesSkeleton } from "./DashboardStatTiles";
import { RevenueChartSkeleton } from "./RevenueChartCard";

const CardSkeleton: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <Card>
    <div className="mb-5">
      <Skeleton className="h-5 w-36" />
      <Skeleton className="mt-2 h-3 w-48" />
    </div>
    {children}
  </Card>
);

const MetricsSkeleton: React.FC<{ count: number }> = ({ count }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
    {Array.from({ length: count }).map((_, index) => (
      <div key={index}>
        <Skeleton className="h-3 w-20" />
        <Skeleton className="mt-2 h-6 w-28" />
      </div>
    ))}
  </div>
);

const RowsSkeleton: React.FC<{ rows: number }> = ({ rows }) => (
  <div className="space-y-4">
    {Array.from({ length: rows }).map((_, index) => (
      <div key={index} className="flex items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="mt-2 h-3 w-1/2" />
        </div>
        <Skeleton className="h-4 w-20 shrink-0" />
      </div>
    ))}
  </div>
);

const ProgressSkeleton: React.FC = () => (
  <div className="space-y-4">
    <Skeleton className="h-2 w-full rounded-full" />
    <MetricsSkeleton count={3} />
  </div>
);

export const DashboardSkeleton: React.FC = () => {
  const t = useTranslations("dashboard");

  return (
    <SkeletonRegion label={t("loading")} className="space-y-4 md:space-y-6">
      <DashboardStatTilesSkeleton />

      <CardSkeleton>
        <RevenueChartSkeleton />
      </CardSkeleton>

      <div className="grid grid-cols-12 gap-4 md:gap-6">
        <div className="col-span-12 space-y-4 md:space-y-6 xl:col-span-7">
          <CardSkeleton>
            <ProgressSkeleton />
          </CardSkeleton>
          <CardSkeleton>
            <RowsSkeleton rows={3} />
          </CardSkeleton>
        </div>
        <div className="col-span-12 space-y-4 md:space-y-6 xl:col-span-5">
          <CardSkeleton>
            <RowsSkeleton rows={3} />
          </CardSkeleton>
          <CardSkeleton>
            <ProgressSkeleton />
          </CardSkeleton>
        </div>
      </div>
    </SkeletonRegion>
  );
};
