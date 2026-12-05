"use client";

import React from "react";
import {
  SKELETON_CARD_CLASS_NAME,
  Skeleton,
  SkeletonRegion,
} from "@/components/ui/skeleton";
import { useSidebar } from "@/context/SidebarContext";

const PageContentBars: React.FC = () => (
  <div>
    <Skeleton className="mb-6 h-7 w-48" />
    <div className="mb-4 flex flex-col gap-3 sm:flex-row">
      <Skeleton className="h-11 w-full rounded-lg sm:w-64" />
      <Skeleton className="h-11 w-full rounded-lg sm:w-40" />
    </div>
    <div className="space-y-6">
      {Array.from({ length: 2 }).map((_, cardIndex) => (
        <div key={cardIndex} className={SKELETON_CARD_CLASS_NAME}>
          <Skeleton className="mb-5 h-5 w-40" />
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, rowIndex) => (
              <Skeleton key={rowIndex} className="h-4 w-full" />
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const PageSkeleton: React.FC = () => (
  <SkeletonRegion>
    <PageContentBars />
  </SkeletonRegion>
);

export const AppShellSkeleton: React.FC = () => {
  const { isExpanded } = useSidebar();

  return (
    <SkeletonRegion className="min-h-screen xl:flex">
      <div
        className={`fixed top-0 bottom-0 left-0 z-50 hidden flex-col border-r border-gray-200 bg-white px-5 lg:flex dark:border-gray-800 dark:bg-gray-900 ${
          isExpanded ? "w-[290px]" : "w-[90px] items-center"
        }`}
      >
        <div className="py-8">
          <Skeleton className={`h-8 ${isExpanded ? "w-40" : "w-8"}`} />
        </div>
        <div className="flex w-full flex-col gap-3">
          {Array.from({ length: 7 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3 px-3 py-2">
              <Skeleton className="h-6 w-6 shrink-0 rounded-md" />
              {isExpanded && <Skeleton className="h-4 flex-1" />}
            </div>
          ))}
        </div>
      </div>

      <div
        className={`flex flex-1 flex-col ${
          isExpanded ? "lg:ml-[290px]" : "lg:ml-[90px]"
        }`}
      >
        <div className="flex h-16 items-center justify-between gap-4 border-b border-gray-200 bg-white px-3 lg:h-[77px] lg:px-6 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-4">
            <Skeleton className="h-10 w-10 rounded-lg lg:h-11 lg:w-11" />
            <Skeleton className="hidden h-10 w-52 rounded-lg lg:block" />
          </div>
          <div className="flex items-center gap-3">
            <Skeleton className="hidden h-11 w-11 rounded-full lg:block" />
            <Skeleton className="h-11 w-11 rounded-full" />
          </div>
        </div>

        <div className="mx-auto w-full max-w-(--breakpoint-2xl) p-4 md:p-6">
          <PageContentBars />
        </div>
      </div>
    </SkeletonRegion>
  );
};
