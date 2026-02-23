"use client";

import AdminLayout from "@/layouts/AdminLayout";

export default function SettingsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <AdminLayout>{children}</AdminLayout>;
}
