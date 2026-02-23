"use client";

import AdminLayout from "@/layouts/AdminLayout";

export default function UserNewsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <AdminLayout>{children}</AdminLayout>;
}
