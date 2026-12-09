import type { Metadata } from "next";

import { AccountPanelHub } from "@/components/account/AccountPanelHub";

export const metadata: Metadata = {
  title: "Mi cuenta | HTL Electronics",
  robots: { index: false, follow: false },
};

export default function CuentaPanelPage() {
  return <AccountPanelHub />;
}
