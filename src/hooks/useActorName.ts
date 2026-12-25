import { useCallback } from "react";
import { useTranslations } from "next-intl";
import { useMe } from "@/features/auth/queries";
import { useOrganization } from "@/features/organizations/queries";
import { useOrganizationStore } from "@/store/organizationStore";

export function useActorName() {
  const t = useTranslations("common");
  const { data: me } = useMe();
  const selectedOrganizationId = useOrganizationStore(
    (state) => state.selectedOrganizationId,
  );
  const { data: organization } = useOrganization(selectedOrganizationId ?? "", {
    enabled: !!selectedOrganizationId,
    retry: false,
  });
  const myId = me?.id;
  const members = organization?.members;

  return useCallback(
    (userId: string | null) => {
      if (!userId) return t("actor.system");
      if (userId === myId) return t("actor.you");
      if (!members) return t("actor.anotherUser");
      const member = members.find((m) => m.userId === userId);
      return member?.userFullName ?? t("actor.formerMember");
    },
    [myId, members, t],
  );
}
