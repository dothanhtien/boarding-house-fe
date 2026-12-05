import React from "react";
import { Metadata } from "next";
import { PageTitle } from "@/components/common/PageTitle";
import { UserAddressCard } from "@/components/user-profile/UserAddressCard";
import { UserInfoCard } from "@/components/user-profile/UserInfoCard";
import UserMetaCard from "@/components/user-profile/UserMetaCard";

export const metadata: Metadata = {
  title: "Profile | Boarding House",
  description: "User profile page in the Boarding House system",
};

export default function Profile() {
  return (
    <div>
      <PageTitle title="Profile" />

      <div className="space-y-6">
        <UserMetaCard />
        <UserInfoCard />
        <UserAddressCard />
      </div>
    </div>
  );
}
