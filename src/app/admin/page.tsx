import type { Metadata } from "next";
import { AdminApp } from "./AdminApp";

// The store's private order panel. Its data comes from /api/admin (worker/index.ts), which needs the
// admin password; this page is only the screen, and shows nothing without signing in.
export const metadata: Metadata = {
  title: "Orders admin",
  robots: { index: false, follow: false },
  // its own app: "Add to Home Screen" opens the admin (needed for phone alerts on iPhone)
  manifest: "/admin/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Everon Admin", statusBarStyle: "default" },
};

export default function AdminPage() {
  return <AdminApp />;
}
