import { Suspense } from "react";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f8f5f0] text-sm text-[#555555]">
          Loading Foundation Admin Portal...
        </div>
      }
    >
      <AdminDashboardClient />
    </Suspense>
  );
}
