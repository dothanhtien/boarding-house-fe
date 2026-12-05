import React from "react";
import {
  Skeleton,
  SkeletonInfoGrid,
  SkeletonList,
  SkeletonRegion,
} from "@/components/ui/skeleton";

const sectionClassName =
  "rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 dark:border-gray-800 dark:bg-white/3";

const SectionSkeleton: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <div className={sectionClassName}>
    <Skeleton className="mb-3 h-5 w-32" />
    {children}
  </div>
);

export const PortalDetailSkeleton: React.FC = () => (
  <SkeletonRegion className="grid items-start gap-4 md:gap-6 lg:grid-cols-3">
    <div className="space-y-4 md:space-y-6 lg:col-span-2">
      <SectionSkeleton>
        <SkeletonInfoGrid
          count={6}
          className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3"
          announce={false}
        />
      </SectionSkeleton>
      <SectionSkeleton>
        <SkeletonList rows={2} variant="divided" announce={false} />
      </SectionSkeleton>
    </div>
    <div className="space-y-4 md:space-y-6">
      <SectionSkeleton>
        <SkeletonList rows={2} variant="divided" announce={false} />
      </SectionSkeleton>
      <SectionSkeleton>
        <SkeletonList rows={2} variant="divided" announce={false} />
      </SectionSkeleton>
    </div>
  </SkeletonRegion>
);
