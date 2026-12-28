import type { QueryClient } from "@tanstack/react-query";
import { dashboardKeys } from "@/features/dashboard/queries";
import { depositReturnKeys } from "@/features/deposit-returns/queries";
import {
  invoiceGenerationRunKeys,
  invoiceKeys,
} from "@/features/invoices/queries";
import { leaseUtilityServiceKeys } from "@/features/lease-utility-services/queries";
import { leaseKeys } from "@/features/leases/queries";
import { organizationKeys } from "@/features/organizations/queries";
import { paymentKeys } from "@/features/payments/queries";
import { propertyKeys } from "@/features/properties/queries";
import { roomKeys } from "@/features/rooms/queries";
import { taskKeys } from "@/features/tasks/queries";
import { tenantKeys } from "@/features/tenants/queries";
import { userKeys } from "@/features/users/queries";
import { utilityReadingKeys } from "@/features/utility-readings/queries";
import { utilityServiceKeys } from "@/features/utility-services/queries";

export const ORGANIZATION_SCOPED_KEYS = [
  organizationKeys.all,
  propertyKeys.all,
  roomKeys.all,
  userKeys.all,
  leaseKeys.all,
  tenantKeys.all,
  utilityServiceKeys.all,
  leaseUtilityServiceKeys.all,
  utilityReadingKeys.all,
  invoiceKeys.all,
  invoiceGenerationRunKeys.all,
  paymentKeys.all,
  depositReturnKeys.all,
  dashboardKeys.all,
  taskKeys.all,
];

export const removeOrganizationScopedQueries = (queryClient: QueryClient) =>
  ORGANIZATION_SCOPED_KEYS.forEach((queryKey) =>
    queryClient.removeQueries({ queryKey }),
  );
