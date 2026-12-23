import React from "react";
import { Metadata } from "next";
import { PageTitle } from "@/components/common/PageTitle";
import { MyAccountView } from "@/features/account/components/MyAccountView";

export const metadata: Metadata = {
  title: "Profile | Boarding House",
  description: "Your Boarding House account",
};

export default function Profile() {
  return (
    <div>
      <PageTitle title="Profile" />
      <MyAccountView />
    </div>
  );
}
