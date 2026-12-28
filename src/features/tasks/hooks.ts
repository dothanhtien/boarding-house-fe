"use client";

import { useMemo } from "react";
import { useOrganization } from "@/features/organizations/queries";
import type { TaskAssignee } from "@/features/tasks/types";
import { useOrganizationStore } from "@/store/organizationStore";

/**
 * Members of the selected organization, the people a task can be assigned to.
 * `currentAssignee` is kept as an option even when it isn't in the list (a
 * former member, or members failed to load), so the select still shows it.
 */
export function useAssigneeOptions(
  currentAssignee: TaskAssignee | null = null,
) {
  const organizationId = useOrganizationStore((s) => s.selectedOrganizationId);
  const {
    data: organization,
    isLoading,
    isError,
  } = useOrganization(organizationId ?? "", {
    enabled: !!organizationId,
    retry: false,
  });

  const options = useMemo(() => {
    const seen = new Set<string>();
    const members = (organization?.members ?? [])
      .filter((member) => {
        if (seen.has(member.userId)) return false;
        seen.add(member.userId);
        return true;
      })
      .map((member) => ({ value: member.userId, label: member.userFullName }));
    if (currentAssignee && !seen.has(currentAssignee.id)) {
      members.push({
        value: currentAssignee.id,
        label: currentAssignee.fullName,
      });
    }
    return members.sort((a, b) => a.label.localeCompare(b.label));
  }, [organization, currentAssignee]);

  return { options, isLoading, isError };
}
