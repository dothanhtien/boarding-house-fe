import React from "react";
import { Skeleton } from "./Skeleton";
import { type AnnounceProps, SkeletonWrap } from "./SkeletonWrap";
import { range } from "./shared";

const ListRow: React.FC = () => (
  <div className="flex items-center justify-between gap-4">
    <div className="min-w-0 flex-1">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="mt-2 h-3 w-1/2" />
    </div>
    <Skeleton className="h-4 w-20 shrink-0" />
  </div>
);

interface SkeletonListProps extends AnnounceProps {
  rows?: number;
  variant?: "bordered" | "divided" | "cards";
}

const LIST_CLASS_NAMES: Record<
  NonNullable<SkeletonListProps["variant"]>,
  { list: string; row: string }
> = {
  bordered: {
    list: "flex flex-col gap-3",
    row: "rounded-lg border border-gray-200 px-4 py-3 dark:border-gray-800",
  },
  divided: {
    list: "divide-y divide-gray-100 dark:divide-white/5",
    row: "py-3",
  },
  cards: {
    list: "flex flex-col gap-3",
    row: "rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 dark:border-gray-800 dark:bg-white/3",
  },
};

export const SkeletonList: React.FC<SkeletonListProps> = ({
  rows = 3,
  variant = "bordered",
  ...announce
}) => {
  const classNames = LIST_CLASS_NAMES[variant];
  return (
    <SkeletonWrap {...announce} className={classNames.list}>
      {range(rows).map((index) => (
        <div key={index} className={classNames.row}>
          <ListRow />
        </div>
      ))}
    </SkeletonWrap>
  );
};
