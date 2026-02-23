"use client";

import AdminLayout from "@/layouts/AdminLayout";

export default function UsersLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <AdminLayout>{children}</AdminLayout>;
}
