import { ROUTES } from "@/config/routeDefinition";
import { NotificationAudience, NotificationEntityType } from "./constants";
import type { Notification } from "./types";

export const getNotificationHref = ({
  audience,
  entityType,
  entityId,
}: Pick<Notification, "audience" | "entityType" | "entityId">):
  string | null => {
  if (!entityId) return null;
  const isTenant = audience === NotificationAudience.Tenant;

  switch (entityType) {
    case NotificationEntityType.Invoice:
      return isTenant
        ? ROUTES.tenantPortalInvoiceDetail(entityId)
        : ROUTES.invoiceDetail(entityId);
    case NotificationEntityType.Lease:
      return isTenant
        ? ROUTES.tenantPortalLeaseDetail(entityId)
        : ROUTES.leaseDetail(entityId);
    case NotificationEntityType.Task:
      return isTenant ? null : ROUTES.taskDetail(entityId);
    default:
      return null;
  }
};

export const parseNotificationListQuery = (query: URLSearchParams) => {
  const page = Number(query.get("page"));

  return {
    unreadOnly: query.get("unreadOnly") === "1",
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
};
