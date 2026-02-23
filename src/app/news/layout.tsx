"use client";

import AdminLayout from "@/layouts/AdminLayout";

export default function NewsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <AdminLayout>{children}</AdminLayout>;
}
