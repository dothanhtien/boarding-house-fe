import React from "react";
import { useTranslations } from "next-intl";
import Badge from "@/components/ui/badge/Badge";
import type { AssetCondition } from "@/features/room-assets/types";

type BadgeColor = React.ComponentProps<typeof Badge>["color"];

const CONDITION_COLORS: Record<AssetCondition, BadgeColor> = {
  good: "success",
  damaged: "warning",
  broken: "error",
};

interface AssetConditionBadgeProps {
  condition: AssetCondition;
}

export const AssetConditionBadge: React.FC<AssetConditionBadgeProps> = ({
  condition,
}) => {
  const t = useTranslations("roomAssets");

  return (
    <Badge size="sm" color={CONDITION_COLORS[condition]}>
      {t(`condition.${condition}`)}
    </Badge>
  );
};
