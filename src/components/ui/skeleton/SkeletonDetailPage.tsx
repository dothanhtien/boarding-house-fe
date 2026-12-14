import React from "react";
import { SkeletonRegion } from "./Skeleton";
import { SkeletonCard } from "./SkeletonCard";
import { SkeletonInfoGrid } from "./SkeletonInfoGrid";
import { SkeletonList } from "./SkeletonList";
import { SkeletonSummary } from "./SkeletonSummary";
import { Card } from "@/components/ui/card";
import { range } from "./shared";

interface SkeletonDetailPageProps {
  infoCount?: number;
  actions?: number;
  extraCards?: number;
}

export const SkeletonDetailPage: React.FC<SkeletonDetailPageProps> = ({
  infoCount = 9,
  actions = 2,
  extraCards = 1,
}) => (
  <SkeletonRegion className="space-y-6">
    <Card>
      <SkeletonSummary actions={actions} announce={false} />
    </Card>
    <SkeletonCard announce={false}>
      <SkeletonInfoGrid count={infoCount} announce={false} />
    </SkeletonCard>
    {range(extraCards).map((index) => (
      <SkeletonCard key={index} announce={false}>
        <SkeletonList rows={2} announce={false} />
      </SkeletonCard>
    ))}
  </SkeletonRegion>
);
