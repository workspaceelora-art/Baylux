import type { Metadata } from "next";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · BAYLUX Admin" }, robots: { index: false, follow: false } };

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div dir="ltr" lang="en" className="min-h-screen bg-mist-50 text-ink" style={{ fontFamily: '"Jost", system-ui, sans-serif' }}>{children}</div>;
}
