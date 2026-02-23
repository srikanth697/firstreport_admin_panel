"use client";

import AdminLayout from "@/layouts/AdminLayout";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <AdminLayout>{children}</AdminLayout>;
}
