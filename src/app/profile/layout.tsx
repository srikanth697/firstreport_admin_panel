"use client";

import AdminLayout from "@/layouts/AdminLayout";

export default function ProfileLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <AdminLayout>{children}</AdminLayout>;
}
