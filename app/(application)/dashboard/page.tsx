import { Dashboard } from "@/components/application/Dashboard";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Company dashboard",
  robots: { index: false, follow: false },
};
export default function Page() {
  return <Dashboard locale="en" />;
}
