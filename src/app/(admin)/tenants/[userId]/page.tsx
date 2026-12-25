import type { Metadata } from "next";
import { TenantDetailView } from "@/features/tenants/components/TenantDetailView";

export const metadata: Metadata = {
  title: "Tenant Details | Boarding House",
  description: "Tenant details page in the Boarding House system",
};

export default async function TenantDetail({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;

  return <TenantDetailView userId={userId} />;
}
