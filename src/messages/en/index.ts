import account from "./account.json";
import apiErrors from "./apiErrors.json";
import auth from "./auth.json";
import billingSettings from "./billingSettings.json";
import common from "./common.json";
import dashboard from "./dashboard.json";
import depositReturns from "./depositReturns.json";
import errorPages from "./errorPages.json";
import invoices from "./invoices.json";
import leaseUtilityServices from "./leaseUtilityServices.json";
import leases from "./leases.json";
import metadata from "./metadata.json";
import navigation from "./navigation.json";
import notifications from "./notifications.json";
import organizations from "./organizations.json";
import paymentGateways from "./paymentGateways.json";
import payments from "./payments.json";
import properties from "./properties.json";
import roomAssets from "./roomAssets.json";
import rooms from "./rooms.json";
import tasks from "./tasks.json";
import tenantPortal from "./tenantPortal.json";
import tenantProfiles from "./tenantProfiles.json";
import tenants from "./tenants.json";
import ui from "./ui.json";
import users from "./users.json";
import utilityReadings from "./utilityReadings.json";
import utilityServices from "./utilityServices.json";
import validation from "./validation.json";
import vietqr from "./vietqr.json";

const messages = {
  account,
  apiErrors,
  auth,
  billingSettings,
  common,
  dashboard,
  depositReturns,
  errorPages,
  invoices,
  leaseUtilityServices,
  leases,
  metadata,
  navigation,
  notifications,
  organizations,
  paymentGateways,
  payments,
  properties,
  roomAssets,
  rooms,
  tasks,
  tenantPortal,
  tenantProfiles,
  tenants,
  ui,
  users,
  utilityReadings,
  utilityServices,
  validation,
  vietqr,
};

export type Messages = typeof messages;

export default messages;
