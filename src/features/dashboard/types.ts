export type DashboardRooms = {
  total: number;
  available: number;
  reserved: number;
  occupied: number;
  maintenance: number;
  occupancyRate: number;
};

export type DashboardExpiringLease = {
  id: string;
  leaseCode: string;
  propertyId: string;
  propertyName: string;
  roomId: string;
  roomNumber: string;
  endDate: string;
  representativeName: string | null;
};

export type DashboardLeases = {
  active: number;
  draft: number;
  expiringSoon: number;
  expiringLeases: DashboardExpiringLease[];
};

export type DashboardBilling = {
  invoiceCount: number;
  paidInvoiceCount: number;
  invoicedAmount: number;
  paidAmount: number;
  outstandingAmount: number;
};

export type DashboardCollections = {
  confirmedCount: number;
  collectedAmount: number;
  awaitingConfirmationCount: number;
  awaitingConfirmationAmount: number;
};

export type DashboardReceivables = {
  unpaidInvoiceCount: number;
  outstandingAmount: number;
  overdueInvoiceCount: number;
  overdueAmount: number;
};

export type DashboardSummary = {
  month: string;
  rooms: DashboardRooms;
  leases: DashboardLeases;
  billing: DashboardBilling;
  collections: DashboardCollections;
  receivables: DashboardReceivables;
};

export type GetDashboardSummaryParams = {
  propertyId?: string;
  month?: string;
  expiringWithinDays?: number;
};

export type DashboardMonthlyRevenue = {
  month: string;
  invoicedAmount: number;
  collectedAmount: number;
  outstandingAmount: number;
};

export type GetDashboardRevenueParams = {
  propertyId?: string;
  from?: string;
  to?: string;
};
