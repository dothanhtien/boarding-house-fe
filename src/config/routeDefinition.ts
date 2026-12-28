type QueryParams = Record<string, string | number | undefined>;

type RoomListParams = {
  propertyId?: string;
  status?: string;
  category?: string;
};

type InvoiceListParams = {
  propertyId?: string;
  status?: string;
  month?: string;
  awaitingSend?: boolean;
};

type PaymentListParams = {
  propertyId?: string;
  method?: string;
  status?: string;
  from?: string;
  to?: string;
};

type TaskListParams = {
  propertyId?: string;
  kind?: string;
  status?: string;
  assignedToMe?: boolean;
  includeSnoozed?: boolean;
};

type UtilityReadingListParams = {
  propertyId?: string;
  month?: string;
  notDone?: boolean;
};

type NotificationListParams = {
  unreadOnly?: boolean;
  page?: number;
};

const toQueryString = (params: QueryParams) => {
  const search = new URLSearchParams(
    Object.entries(params)
      .filter(([, value]) => value !== undefined && value !== "")
      .map(([key, value]) => [key, String(value)]),
  ).toString();
  return search ? `?${search}` : "";
};

const toNotificationListQuery = ({
  unreadOnly,
  page = 1,
}: NotificationListParams) =>
  toQueryString({
    unreadOnly: unreadOnly ? 1 : undefined,
    page: page > 1 ? page : undefined,
  });

export const ROUTES = {
  signIn: "/signin",
  signInWith: (
    params: {
      identifier?: string;
      verified?: boolean;
      passwordReset?: boolean;
    } = {},
  ) =>
    `/signin${toQueryString({
      identifier: params.identifier,
      verified: params.verified ? 1 : undefined,
      reset: params.passwordReset ? 1 : undefined,
    })}`,
  signUp: "/signup",
  checkEmail: (params: { email?: string; sent?: boolean } = {}) =>
    `/check-email${toQueryString({
      email: params.email,
      sent: params.sent ? 1 : undefined,
    })}`,
  verifyEmail: "/verify-email",
  forgotPassword: (params: { email?: string } = {}) =>
    `/forgot-password${toQueryString({ email: params.email })}`,
  resetPassword: "/reset-password",
  dashboard: "/",
  profile: "/profile",
  notifications: (params: NotificationListParams = {}) =>
    `/notifications${toNotificationListQuery(params)}`,
  users: "/users",
  organizations: "/organizations",
  organizationDetail: (id: string) => `/organizations/${id}`,
  properties: "/properties",
  propertyDetail: (id: string) => `/properties/${id}`,
  rooms: (params: RoomListParams = {}) => `/rooms${toQueryString(params)}`,
  createRoom: (params: { propertyId?: string } = {}) =>
    `/rooms/new${toQueryString(params)}`,
  createPropertyRoom: (propertyId: string) =>
    `/properties/${propertyId}/rooms/new`,
  roomDetail: (id: string) => `/rooms/${id}`,
  editRoom: (id: string) => `/rooms/${id}/edit`,
  propertyRoomDetail: (propertyId: string, roomId: string) =>
    `/properties/${propertyId}/rooms/${roomId}`,
  editPropertyRoom: (propertyId: string, roomId: string) =>
    `/properties/${propertyId}/rooms/${roomId}/edit`,
  utilityReadings: ({ notDone, ...params }: UtilityReadingListParams = {}) =>
    `/utility-readings${toQueryString({
      ...params,
      notDone: notDone ? 1 : undefined,
    })}`,
  invoices: ({ awaitingSend, ...params }: InvoiceListParams = {}) =>
    `/invoices${toQueryString({
      ...params,
      awaitingSend: awaitingSend ? 1 : undefined,
    })}`,
  invoiceDetail: (id: string) => `/invoices/${id}`,
  createInvoice: "/invoices/new",
  invoiceGenerationRuns: (
    params: { propertyId?: string; month?: string; page?: number } = {},
  ) => `/invoices/generation-runs${toQueryString(params)}`,
  payments: (params: PaymentListParams = {}) =>
    `/payments${toQueryString(params)}`,
  depositReturns: (
    params: { view?: string; propertyId?: string; status?: string } = {},
  ) => `/deposit-returns${toQueryString(params)}`,
  leases: (params: { propertyId?: string; status?: string } = {}) =>
    `/leases${toQueryString(params)}`,
  createLease: (roomId?: string) =>
    roomId ? `/leases/new?roomId=${encodeURIComponent(roomId)}` : "/leases/new",
  leaseDetail: (id: string) => `/leases/${id}`,
  editLease: (id: string) => `/leases/${id}/edit`,
  tenants: (params: { propertyId?: string; status?: string } = {}) =>
    `/tenants${toQueryString(params)}`,
  tenantDetail: (userId: string) => `/tenants/${userId}`,
  tasks: ({ assignedToMe, includeSnoozed, ...params }: TaskListParams = {}) =>
    `/tasks${toQueryString({
      ...params,
      assignedToMe: assignedToMe ? 1 : undefined,
      includeSnoozed: includeSnoozed ? 1 : undefined,
    })}`,
  taskDetail: (id: string) => `/tasks/${id}`,
  tenantPortal: "/tenant-portal",
  tenantPortalLeases: (params: { status?: string } = {}) =>
    `/tenant-portal/leases${toQueryString(params)}`,
  tenantPortalLeaseDetail: (id: string) => `/tenant-portal/leases/${id}`,
  tenantPortalInvoices: (
    params: { leaseId?: string; status?: string; month?: string } = {},
  ) => `/tenant-portal/invoices${toQueryString(params)}`,
  tenantPortalInvoiceDetail: (id: string) => `/tenant-portal/invoices/${id}`,
  tenantPortalPayments: (params: { status?: string } = {}) =>
    `/tenant-portal/payments${toQueryString(params)}`,
  tenantPortalVnPayReturn: "/tenant-portal/payments/vnpay-return",
  tenantPortalMoMoReturn: "/tenant-portal/payments/momo-return",
  tenantPortalNotifications: (params: NotificationListParams = {}) =>
    `/tenant-portal/notifications${toNotificationListQuery(params)}`,
  tenantPortalProfile: "/tenant-portal/profile",
};
