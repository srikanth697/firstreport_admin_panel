"use client";

import React from "react";
import { TrendingUp, TrendingDown, LucideIcon } from "lucide-react";
import Link from "next/link";

interface StatCardProps {
    title: string;
    value: string;
    trend: string;
    isPositive: boolean;
    icon: LucideIcon;
    color: string;
    href?: string;
}

export default function StatCard({ title, value, trend, isPositive, icon: Icon, color, href }: StatCardProps) {
    const CardContent = (
        <div className={`bg-white rounded-[24px] p-6 border border-border/50 shadow-card flex flex-col items-center text-center group hover:shadow-xl transition-all duration-500 hover:-translate-y-1 ${href ? 'cursor-pointer' : ''}`}>

            {/* Icon Box */}
            <div className={`w-14 h-14 ${color} rounded-2xl flex items-center justify-center text-white shadow-lg shadow-current/20 mb-4 group-hover:scale-110 transition-transform duration-500`}>
                <Icon size={24} strokeWidth={2.5} />
            </div>

            {/* Info */}
            <div className="space-y-1">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{title}</p>
                <h3 className="text-3xl font-black text-gray-800 tracking-tight">{value}</h3>
            </div>

            {/* Trend */}
            <div className={`mt-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold ${isPositive ? "text-success bg-green-50" : "text-danger bg-red-50"
                }`}>
                <div className="flex items-center gap-1">
                    {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                    <span>{trend}</span>
                </div>
                <span className="text-gray-400 opacity-80">from last month</span>
            </div>

        </div>
    );

    if (href) {
        return <Link href={href} className="block">{CardContent}</Link>;
    }

    return CardContent;
}
