import type { Metadata } from "next";
import { DepositReturnsView } from "@/features/deposit-returns/components/DepositReturnsView";

export const metadata: Metadata = {
  title: "Deposit returns | Boarding House",
  description: "Deposits returned to tenants when their leases end",
};

export default function DepositReturns() {
  return <DepositReturnsView />;
}
