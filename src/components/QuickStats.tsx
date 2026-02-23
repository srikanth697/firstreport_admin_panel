"use client";

import React from "react";
import { Eye, MessageSquare, Users, LucideIcon } from "lucide-react";

interface QuickStatProps {
    title: string;
    value: string;
    trend: string;
    icon: LucideIcon;
    color: string;
    bgColor: string;
}

function QuickStatItem({ title, value, trend, icon: Icon, color, bgColor }: QuickStatProps) {
    return (
        <div className={`p-5 rounded-3xl border border-transparent hover:border-gray-100 transition-all duration-300 group ${bgColor}`}>
            <div className="flex items-center justify-between">
                <div className="space-y-1">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">{title}</p>
                    <h4 className="text-2xl font-black text-gray-800">{value}</h4>
                    <p className="text-[11px] font-bold text-success">{trend} increase</p>
                </div>
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${color} bg-white shadow-sm group-hover:scale-110 transition-transform`}>
                    <Icon size={20} strokeWidth={2.5} />
                </div>
            </div>
        </div>
    );
}

interface QuickStatsProps {
    data?: {
        totalViews: number;
        engagement: number;
        activeUsers: number;
    };
}

export default function QuickStats({ data }: QuickStatsProps) {
    const stats = data || {
        totalViews: 156200,
        engagement: 89.5,
        activeUsers: 2341
    };

    const formatNumber = (num: number) => {
        if (num >= 1000) return (num / 1000).toFixed(1) + "K";
        return num.toString();
    };

    return (
        <div className="bg-white rounded-[24px] p-6 border border-border/50 shadow-card space-y-6 h-full">
            <h3 className="text-lg font-bold text-gray-800 tracking-tight px-2">Quick Stats</h3>

            <div className="space-y-4">
                <QuickStatItem
                    title="Total Views"
                    value={formatNumber(stats.totalViews)}
                    trend="+18.3%"
                    icon={Eye}
                    color="text-primary"
                    bgColor="bg-blue-50/50"
                />
                <QuickStatItem
                    title="Engagement"
                    value={`${stats.engagement}%`}
                    trend="+5.2%"
                    icon={MessageSquare}
                    color="text-success"
                    bgColor="bg-green-50/50"
                />
                <QuickStatItem
                    title="Active Users"
                    value={stats.activeUsers.toLocaleString()}
                    trend="+12.8%"
                    icon={Users}
                    color="text-purple-600"
                    bgColor="bg-purple-50/50"
                />
            </div>
        </div>
    );
}
