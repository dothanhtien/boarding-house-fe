import account from "./account.json";
import apiErrors from "./apiErrors.json";
import auth from "./auth.json";
import common from "./common.json";
import errorPages from "./errorPages.json";
import invoices from "./invoices.json";
import leaseUtilityServices from "./leaseUtilityServices.json";
import leases from "./leases.json";
import metadata from "./metadata.json";
import navigation from "./navigation.json";
import paymentGateways from "./paymentGateways.json";
import payments from "./payments.json";
import roomAssets from "./roomAssets.json";
import rooms from "./rooms.json";
import tenantPortal from "./tenantPortal.json";
import tenantProfiles from "./tenantProfiles.json";
import tenants from "./tenants.json";
import ui from "./ui.json";
import utilityReadings from "./utilityReadings.json";
import utilityServices from "./utilityServices.json";
import validation from "./validation.json";
import vietqr from "./vietqr.json";

const messages = {
  account,
  apiErrors,
  auth,
  common,
  errorPages,
  invoices,
  leaseUtilityServices,
  leases,
  metadata,
  navigation,
  paymentGateways,
  payments,
  roomAssets,
  rooms,
  tenantPortal,
  tenantProfiles,
  tenants,
  ui,
  utilityReadings,
  utilityServices,
  validation,
  vietqr,
};

export type Messages = typeof messages;

export default messages;
