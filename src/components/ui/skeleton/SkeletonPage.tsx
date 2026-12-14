import React from "react";
import { Card } from "@/components/ui/card";
import { Skeleton, SkeletonRegion } from "./Skeleton";

export const SkeletonPageContent: React.FC = () => (
  <div>
    <Skeleton className="mb-6 h-7 w-48" />
    <div className="mb-4 flex flex-col gap-3 sm:flex-row">
      <Skeleton className="h-11 w-full rounded-lg sm:w-64" />
      <Skeleton className="h-11 w-full rounded-lg sm:w-40" />
    </div>
    <div className="space-y-6">
      {Array.from({ length: 2 }).map((_, cardIndex) => (
        <Card key={cardIndex}>
          <Skeleton className="mb-5 h-5 w-40" />
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, rowIndex) => (
              <Skeleton key={rowIndex} className="h-4 w-full" />
            ))}
          </div>
        </Card>
      ))}
    </div>
  </div>
);

export const SkeletonPage: React.FC = () => (
  <SkeletonRegion>
    <SkeletonPageContent />
  </SkeletonRegion>
);
