import React from "react";
import { Skeleton } from "./Skeleton";
import { type AnnounceProps, SkeletonWrap } from "./SkeletonWrap";
import { range } from "./shared";

interface SkeletonFormProps extends AnnounceProps {
  fields?: number;
}

export const SkeletonForm: React.FC<SkeletonFormProps> = ({
  fields = 6,
  ...announce
}) => (
  <SkeletonWrap {...announce}>
    <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">
      {range(fields).map((index) => (
        <div key={index}>
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-2 h-11 w-full rounded-lg" />
        </div>
      ))}
    </div>
    <div className="mt-6 flex justify-end gap-3">
      <Skeleton className="h-11 w-24 rounded-lg" />
      <Skeleton className="h-11 w-28 rounded-lg" />
    </div>
  </SkeletonWrap>
);
