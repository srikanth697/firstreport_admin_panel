"use client";

import AdminLayout from "@/layouts/AdminLayout";

export default function NotificationsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <AdminLayout>{children}</AdminLayout>;
}
