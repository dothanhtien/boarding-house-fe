import React from "react";
import { Skeleton } from "./Skeleton";
import { SkeletonInfoGrid } from "./SkeletonInfoGrid";
import { type AnnounceProps, SkeletonWrap } from "./SkeletonWrap";
import { SKELETON_CARD_CLASS_NAME } from "./shared";

interface SkeletonCardProps extends AnnounceProps {
  children?: React.ReactNode;
  showTitle?: boolean;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({
  children,
  showTitle = true,
  ...announce
}) => (
  <SkeletonWrap {...announce} className={SKELETON_CARD_CLASS_NAME}>
    {showTitle && <Skeleton className="mb-5 h-5 w-40 lg:mb-6" />}
    {children ?? <SkeletonInfoGrid announce={false} />}
  </SkeletonWrap>
);
