"use client";

import React, { useState, useEffect } from "react";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend,
} from "recharts";
import { ChevronDown } from "lucide-react";

const defaultData = [
    { name: "Jan", newsPublished: 400, newUsers: 240 },
    { name: "Feb", newsPublished: 300, newUsers: 200 },
    { name: "Mar", newsPublished: 500, newUsers: 320 },
    { name: "Apr", newsPublished: 450, newUsers: 280 },
    { name: "May", newsPublished: 600, newUsers: 400 },
    { name: "Jun", newsPublished: 780, newUsers: 450 },
];

interface AnalyticsChartProps {
    data?: any[];
}

export default function AnalyticsChart({ data }: AnalyticsChartProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    const chartData = data || defaultData;

    return (
        <div className="bg-white rounded-[24px] p-8 border border-border/50 shadow-card">

            {/* Chart Header */}
            <div className="flex items-center justify-between mb-10">
                <div>
                    <h3 className="text-xl font-bold text-gray-900 tracking-tight">Analytics Overview</h3>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 border border-blue-100 rounded-xl text-xs font-bold text-[#2563EB] hover:bg-blue-50 transition-all shadow-sm">
                    Last 6 months
                    <ChevronDown size={14} />
                </button>
            </div>

            {/* Chart Area */}
            <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorNews" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1} />
                                <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.1} />
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }}
                            dy={15}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }}
                            dx={-5}
                        />
                        <Tooltip
                            contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '12px' }}
                            itemStyle={{ fontWeight: 800 }}
                        />
                        <Legend
                            verticalAlign="bottom"
                            height={36}
                            iconType="circle"
                            formatter={(value) => <span className="text-sm font-bold text-gray-700 mr-4">{value}</span>}
                        />
                        <Area
                            type="monotone"
                            dataKey="newsPublished"
                            name="News Published"
                            stroke="#2563eb"
                            strokeWidth={4}
                            fillOpacity={1}
                            fill="url(#colorNews)"
                            animationDuration={1500}
                        />
                        <Area
                            type="monotone"
                            dataKey="newUsers"
                            name="New Users"
                            stroke="#10b981"
                            strokeWidth={4}
                            fillOpacity={1}
                            fill="url(#colorUsers)"
                            animationDuration={2000}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

        </div>
    );
}
