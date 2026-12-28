import React from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { ROUTES } from "@/config/routeDefinition";
import {
  ROOM_STATUS_INDICATOR_CLASSES,
  RoomStatus,
} from "@/features/rooms/constants";
import type { DashboardRooms } from "../types";
import { getRatio } from "../utils";
import { DashboardCard } from "./DashboardCard";

interface RoomsCardProps {
  rooms: DashboardRooms;
  propertyId?: string;
}

export const RoomsCard: React.FC<RoomsCardProps> = ({ rooms, propertyId }) => {
  const t = useTranslations();

  return (
    <DashboardCard
      title={t("dashboard.rooms.title")}
      subtitle={t("dashboard.rooms.count", { count: rooms.total })}
      action={{
        label: t("dashboard.rooms.view"),
        href: ROUTES.rooms({ propertyId }),
      }}
    >
      {rooms.total === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
          {t("dashboard.rooms.none")}
        </p>
      ) : (
        <div className="space-y-4">
          <div
            className="flex h-3 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800"
            aria-hidden
          >
            {Object.values(RoomStatus).map((value) => (
              <div
                key={value}
                className={ROOM_STATUS_INDICATOR_CLASSES[value].dot}
                style={{
                  width: `${getRatio(rooms[value], rooms.total) * 100}%`,
                }}
              />
            ))}
          </div>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-1">
            {Object.values(RoomStatus).map((value) => (
              <li key={value}>
                <Link
                  href={ROUTES.rooms({ propertyId, status: value })}
                  className="-mx-2 flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition hover:bg-gray-50 dark:hover:bg-white/5"
                >
                  <span
                    className={`size-2.5 shrink-0 rounded-full ${ROOM_STATUS_INDICATOR_CLASSES[value].dot}`}
                  />
                  <span className="text-gray-500 dark:text-gray-400">
                    {t(`rooms.status.${value}`)}
                  </span>
                  <span className="ml-auto font-medium text-gray-800 dark:text-white/90">
                    {rooms[value]}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </DashboardCard>
  );
};
