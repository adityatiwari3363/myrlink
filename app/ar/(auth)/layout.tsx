import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "حساب آمن | MYRLINK",
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
