import React from "react";
import { Skeleton } from "./Skeleton";
import { type AnnounceProps, SkeletonWrap } from "./SkeletonWrap";
import { range } from "./shared";

const INFO_GRID_CLASS_NAME =
  "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-7 xl:grid-cols-3";

interface SkeletonInfoGridProps extends AnnounceProps {
  count?: number;
  className?: string;
}

export const SkeletonInfoGrid: React.FC<SkeletonInfoGridProps> = ({
  count = 6,
  className = INFO_GRID_CLASS_NAME,
  ...announce
}) => (
  <SkeletonWrap {...announce} className={className}>
    {range(count).map((index) => (
      <div key={index}>
        <Skeleton className="h-3 w-20" />
        <Skeleton className="mt-2.5 h-4 w-32 max-w-full" />
      </div>
    ))}
  </SkeletonWrap>
);
