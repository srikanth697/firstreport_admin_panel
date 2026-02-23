"use client";

import AdminLayout from "@/layouts/AdminLayout";

export default function CategoriesLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <AdminLayout>{children}</AdminLayout>;
}
