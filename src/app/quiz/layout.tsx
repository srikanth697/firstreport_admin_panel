"use client";

import AdminLayout from "@/layouts/AdminLayout";

export default function QuizLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <AdminLayout>{children}</AdminLayout>;
}
