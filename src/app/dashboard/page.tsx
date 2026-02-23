"use client";

import React, { useState, useEffect } from "react";
import StatCard from "@/components/StatCard";
import AnalyticsChart from "@/components/AnalyticsChart";
import QuickStats from "@/components/QuickStats";
import RecentActivity from "@/components/RecentActivity";
import { Newspaper, FileText, Users, Brain, AlertTriangle, Loader2 } from "lucide-react";
import { fetchDashboardApi } from "@/services/api";

export default function DashboardPage() {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadDashboardData = async () => {
            try {
                const data = await fetchDashboardApi();
                setStats(data);
            } catch (error) {
                console.error("Failed to load dashboard data:", error);
            } finally {
                setLoading(false);
            }
        };

        loadDashboardData();
    }, []);

    // Transformation for Chart
    const chartData = stats?.analytics?.months.map((month: string, i: number) => ({
        name: month,
        newUsers: stats.analytics.newUsers[i],
        newsPublished: stats.analytics.newsPublished[i]
    }));

    const s = stats?.stats || {};
    const g = stats?.stats?.growth || {};

    return (
        <div className="space-y-10 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">

            {/* Welcome Header */}
            <div className="pt-2 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-black text-gray-900 tracking-tight">Dashboard Overview</h1>
                    <p className="text-gray-500 font-bold tracking-tight mt-1">
                        Welcome back! Here's what's happening today.
                    </p>
                </div>
                {loading && <Loader2 className="w-5 h-5 text-primary animate-spin" />}
            </div>

            {/* 5-Column Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                <StatCard
                    title="Total News"
                    value={(s.totalNews || 0).toLocaleString()}
                    trend={`${g.news || 0}%`}
                    isPositive={g.news >= 0}
                    icon={Newspaper}
                    color="bg-[#2563EB]"
                    href="/news"
                />
                <StatCard
                    title="User News"
                    value={(s.userSubmitted || 0).toString()}
                    trend={s.userSubmitted > 0 ? "Review Items" : "Clean"}
                    isPositive={s.userSubmitted === 0}
                    icon={FileText}
                    color="bg-[#10B981]"
                    href="/user-news"
                />
                <StatCard
                    title="Total Users"
                    value={(s.totalUsers || 0).toLocaleString()}
                    trend={`${g.users || 0}%`}
                    isPositive={g.users >= 0}
                    icon={Users}
                    color="bg-purple-600"
                    href="/users"
                />
                <StatCard
                    title="Total Quizzes"
                    value={(s.totalQuizzes || 0).toLocaleString()}
                    trend={`${g.quizzes || 0}%`}
                    isPositive={g.quizzes >= 0}
                    icon={Brain}
                    color="bg-orange-500"
                    href="/quiz"
                />
                <StatCard
                    title="Fake News"
                    value={(s.fakeNews || 0).toString()}
                    trend={`${g.fakeNews || 0}%`}
                    isPositive={g.fakeNews <= 0}
                    icon={AlertTriangle}
                    color="bg-danger"
                    href="/user-news"
                />
            </div>

            {/* Main Stats Area */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">

                {/* Analytics Chart (2/3 width) */}
                <div className="xl:col-span-2">
                    <AnalyticsChart data={chartData} />
                </div>

                {/* Quick Stats (1/3 width) */}
                <div className="xl:col-span-1">
                    <QuickStats data={stats?.quickStats} />
                </div>

            </div>

            {/* Recent Activity */}
            <div className="pb-10">
                <RecentActivity activities={stats?.recentActivity} />
            </div>

        </div>
    );
}

