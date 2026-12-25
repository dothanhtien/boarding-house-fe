import React from "react";
import { useTranslations } from "next-intl";
import { ROUTES } from "@/config/routeDefinition";
import { LeaseStatus } from "@/features/leases/constants";
import {
  ROOM_STATUS_INDICATOR_CLASSES,
  RoomStatus,
} from "@/features/rooms/constants";
import type { DashboardLeases, DashboardRooms } from "../types";
import { getRatio } from "../utils";
import { DashboardCard, DashboardMetric } from "./DashboardCard";

interface RoomsCardProps {
  rooms: DashboardRooms;
  leases: DashboardLeases;
  propertyId?: string;
}

export const RoomsCard: React.FC<RoomsCardProps> = ({
  rooms,
  leases,
  propertyId,
}) => {
  const t = useTranslations();

  return (
    <DashboardCard
      title="Rooms & leases"
      subtitle={`${rooms.total} room${rooms.total === 1 ? "" : "s"}`}
      action={{ label: "View rooms", href: ROUTES.rooms({ propertyId }) }}
    >
      {rooms.total === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
          No rooms yet.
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
          <ul className="grid grid-cols-2 gap-3">
            {Object.values(RoomStatus).map((value) => (
              <li key={value} className="flex items-center gap-2 text-sm">
                <span
                  className={`size-2.5 shrink-0 rounded-full ${ROOM_STATUS_INDICATOR_CLASSES[value].dot}`}
                />
                <span className="text-gray-500 dark:text-gray-400">
                  {t(`rooms.status.${value}`)}
                </span>
                <span className="ml-auto font-medium text-gray-800 dark:text-white/90">
                  {rooms[value]}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-5 grid grid-cols-2 gap-4 border-t border-gray-100 pt-5 dark:border-gray-800">
        <DashboardMetric
          label="Active leases"
          value={leases.active}
          href={ROUTES.leases({ propertyId, status: LeaseStatus.Active })}
        />
        <DashboardMetric
          label="Draft leases"
          value={leases.draft}
          hint={leases.draft > 0 ? "Not activated yet" : undefined}
          href={ROUTES.leases({ propertyId, status: LeaseStatus.Draft })}
        />
      </div>
    </DashboardCard>
  );
};
