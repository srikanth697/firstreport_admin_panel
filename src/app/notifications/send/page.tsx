"use client";

import React from "react";
import {
    ArrowLeft,
    Upload,
    Send,
    ChevronDown,
    LayoutDashboard,
    Newspaper,
    FileText,
    Brain,
    Users,
    Bell,
    Sparkles
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SendNotificationPage() {
    const router = useRouter();

    const templates = [
        {
            title: "New Content Announcement",
            description: "Notify users about new articles"
        },
        {
            title: "Weekly Newsletter",
            description: "Send weekly digest to subscribers"
        },
        {
            title: "System Update",
            description: "Inform about platform updates"
        }
    ];

    const menuItems = [
        { name: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
        { name: "News Management", icon: Newspaper, path: "/news" },
        { name: "User Submitted News", icon: FileText, path: "/user-news", active: true },
        { name: "Quiz Management", icon: Brain, path: "/quiz" },
        { name: "Users Management", icon: Users, path: "/users" },
        { name: "AI News Management", icon: Sparkles, path: "/ai-news" },
        { name: "Notifications", icon: Bell, path: "/notifications" }
    ];

    return (
        <div className="min-h-screen bg-gray-50/30 flex">

            {/* Left Sidebar */}
            <aside className="w-[280px] bg-white border-r border-gray-100 p-6 flex flex-col">

                {/* Logo */}
                <div className="flex items-center gap-3 mb-10">
                    <div className="w-12 h-12 bg-[#2563EB] rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                        <FileText size={24} className="text-white" strokeWidth={2.5} />
                    </div>
                    <div>
                        <h1 className="text-lg font-black text-gray-800 tracking-tight">First Report</h1>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Admin Panel</p>
                    </div>
                </div>

                {/* Menu Items */}
                <nav className="space-y-2 flex-1">
                    {menuItems.map((item) => (
                        <Link key={item.path} href={item.path}>
                            <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all cursor-pointer ${item.active
                                ? "bg-blue-50 text-[#2563EB]"
                                : "text-gray-600 hover:bg-gray-50"
                                }`}>
                                <item.icon size={20} strokeWidth={2.5} />
                                <span className="text-sm font-bold">{item.name}</span>
                            </div>
                        </Link>
                    ))}
                </nav>

            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col">

                {/* Header */}
                <header className="bg-white border-b border-gray-100 px-10 py-6 flex items-center gap-6">
                    <button
                        onClick={() => router.back()}
                        className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-400"
                    >
                        <ArrowLeft size={24} />
                    </button>
                    <h2 className="text-lg font-medium text-gray-500">
                        Send notifications to your users
                    </h2>
                </header>

                {/* Scrollable Content */}
                <main className="flex-1 overflow-y-auto p-10">
                    <div className="max-w-4xl mx-auto space-y-8">

                        {/* Create Notification Card */}
                        <div className="bg-white rounded-[24px] p-10 border border-gray-100 shadow-sm space-y-10">

                            <h2 className="text-2xl font-bold text-gray-800 tracking-tight">
                                Create Notification
                            </h2>

                            <div className="space-y-8">

                                {/* Notification Title */}
                                <div className="space-y-3">
                                    <label className="text-sm font-bold text-gray-800">
                                        Notification Title *
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Enter notification title"
                                        className="w-full bg-gray-50/50 border border-gray-100 rounded-[20px] py-4 px-6 text-[15px] font-medium text-gray-600 outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all placeholder:text-gray-400"
                                    />
                                </div>

                                {/* Message */}
                                <div className="space-y-3">
                                    <label className="text-sm font-bold text-gray-800">
                                        Message *
                                    </label>
                                    <textarea
                                        rows={4}
                                        placeholder="Enter notification message"
                                        className="w-full bg-gray-50/50 border border-gray-100 rounded-[24px] py-4 px-6 text-[15px] font-medium text-gray-600 outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all placeholder:text-gray-400 resize-none"
                                    />
                                </div>


                                {/* Target Audience */}
                                <div className="space-y-3">
                                    <label className="text-sm font-bold text-gray-800">
                                        Target Audience *
                                    </label>
                                    <div className="relative group">
                                        <select className="appearance-none w-full bg-white border border-gray-100 rounded-[20px] py-4 px-6 text-[15px] font-semibold text-gray-600 outline-none hover:bg-gray-50 transition-all cursor-pointer shadow-sm">
                                            <option>All Users</option>
                                            <option>Active Users</option>
                                            <option>Blocked Users</option>
                                        </select>
                                        <ChevronDown size={18} className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none group-hover:text-gray-600 transition-colors" />
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex items-center gap-4 pt-4">
                                    <button className="flex-1 flex items-center justify-center gap-3 bg-[#2563EB] text-white py-5 rounded-[20px] text-[15px] font-bold shadow-lg shadow-blue-500/30 hover:bg-blue-700 transition-all">
                                        <Send size={20} className="-rotate-12" />
                                        Send Notification
                                    </button>
                                    <button
                                        onClick={() => router.back()}
                                        className="px-10 py-5 bg-white border border-gray-100 rounded-[20px] text-[15px] font-bold text-gray-500 hover:bg-gray-50 transition-all shadow-sm"
                                    >
                                        Cancel
                                    </button>
                                </div>

                            </div>

                        </div>

                        {/* Quick Templates Card */}
                        <div className="bg-white rounded-[24px] p-10 border border-gray-100 shadow-sm space-y-8">

                            <h2 className="text-xl font-bold text-gray-800 tracking-tight">
                                Quick Templates
                            </h2>

                            <div className="grid grid-cols-1 gap-4">
                                {templates.map((template, idx) => (
                                    <div
                                        key={idx}
                                        className="bg-gray-50/50 border border-gray-100 rounded-[24px] p-8 hover:bg-blue-50/30 hover:border-blue-100 transition-all cursor-pointer group"
                                    >
                                        <h4 className="font-bold text-gray-800 group-hover:text-primary transition-colors text-lg">
                                            {template.title}
                                        </h4>
                                        <p className="text-sm font-medium text-gray-500 mt-1">
                                            {template.description}
                                        </p>
                                    </div>
                                ))}
                            </div>

                        </div>

                    </div>
                </main>

            </div>

        </div>
    );
}
