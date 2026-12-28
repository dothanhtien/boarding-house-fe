import React from "react";
import { Skeleton } from "./Skeleton";
import { type AnnounceProps, SkeletonWrap } from "./SkeletonWrap";
import { range } from "./shared";

interface SkeletonSummaryProps extends AnnounceProps {
  actions?: number;
  showAmount?: boolean;
}

export const SkeletonSummary: React.FC<SkeletonSummaryProps> = ({
  actions = 2,
  showAmount = true,
  ...announce
}) => (
  <SkeletonWrap
    {...announce}
    className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between"
  >
    <div className="min-w-0 flex-1">
      <div className="flex items-center gap-3">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-5 w-16 rounded-full" />
      </div>
      <Skeleton className="mt-3 h-4 w-64 max-w-full" />
      {showAmount && (
        <>
          <Skeleton className="mt-6 h-8 w-44" />
          <Skeleton className="mt-2 h-3 w-24" />
        </>
      )}
    </div>
    {actions > 0 && (
      <div className="flex flex-col gap-3 sm:flex-row">
        {range(actions).map((index) => (
          <Skeleton key={index} className="h-11 w-full rounded-lg sm:w-24" />
        ))}
      </div>
    )}
  </SkeletonWrap>
);
