import React from "react";
import { SkeletonRegion } from "./Skeleton";

export interface AnnounceProps {
  announce?: boolean;
  label?: string;
}

interface SkeletonWrapProps extends AnnounceProps {
  className?: string;
  children: React.ReactNode;
}

export const SkeletonWrap: React.FC<SkeletonWrapProps> = ({
  announce = true,
  label,
  className,
  children,
}) =>
  announce ? (
    <SkeletonRegion label={label} className={className}>
      {children}
    </SkeletonRegion>
  ) : (
    <div className={className}>{children}</div>
  );
