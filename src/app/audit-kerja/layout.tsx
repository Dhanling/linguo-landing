// [audit-kerja-v1] Form internal ber-token — jangan diindeks.
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Audit Pekerjaan & Delegasi AI — Linguo",
  robots: { index: false, follow: false, nocache: true },
};

export default function NoIndexLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
