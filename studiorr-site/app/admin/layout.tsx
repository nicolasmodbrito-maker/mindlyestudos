import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: { default: "Painel", template: "%s · Painel Studio RR" },
  manifest: "/admin.webmanifest",
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "Studio RR", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#f6f1ec",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
