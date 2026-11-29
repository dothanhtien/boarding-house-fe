import type { Metadata } from "next";
import { VnPayReturnView } from "@/features/tenant-portal/components/VnPayReturnView";

export const metadata: Metadata = {
  title: "Online payment | Boarding House",
  description: "Online payment result in the Boarding House tenant portal",
};

export default function Page() {
  return <VnPayReturnView />;
}
