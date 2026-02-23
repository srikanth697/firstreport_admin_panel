"use client";

import AdminLayout from "@/layouts/AdminLayout";

export default function AINewsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <AdminLayout>{children}</AdminLayout>;
}
