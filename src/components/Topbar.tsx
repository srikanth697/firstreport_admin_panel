"use client";

import React, { useState, useEffect } from "react";
import { Search, Bell, Menu, User } from "lucide-react";
import Link from "next/link";
import { getProfile, getImageUrl } from "@/services/api";

export default function Topbar({ title = "Dashboard" }: { title?: string }) {
    const [admin, setAdmin] = useState<{ fullName: string; email: string; avatar?: string } | null>(null);

    useEffect(() => {
        const fetchAdmin = async () => {
            try {
                const response = await getProfile();
                if (response.success && response.user) {
                    setAdmin(response.user);
                }
            } catch (error) {
                console.error("Failed to fetch admin profile for Topbar:", error);
            }
        };
        fetchAdmin();
    }, []);

    return (
        <div className="h-[70px] flex items-center justify-between px-8 bg-white border-b border-gray-50">

            {/* Left: Menu & Title */}
            <div className="flex items-center gap-6">
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-400 lg:hidden">
                    <Menu size={20} />
                </button>
                <h2 className="text-2xl font-black text-gray-900 tracking-tight">{title}</h2>
            </div>

            {/* Right: Search, Notif, Profile */}
            <div className="flex items-center gap-8">

                {/* Search Bar */}
                <div className="hidden md:flex items-center gap-3 bg-gray-50 border border-gray-100 rounded-2xl px-5 py-2.5 w-[320px] focus-within:ring-4 focus-within:ring-primary/5 focus-within:border-primary focus-within:bg-white transition-all shadow-sm">
                    <Search size={18} className="text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search dashboard..."
                        className="bg-transparent border-none outline-none text-sm font-bold text-gray-700 w-full placeholder:text-gray-400"
                    />
                </div>

                {/* Notifications */}
                <button className="relative p-2.5 bg-white border border-gray-100 rounded-xl hover:bg-gray-50 transition-all shadow-sm group">
                    <Bell size={20} className="text-gray-500 group-hover:text-primary transition-colors" />
                    <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full"></span>
                </button>

                {/* Admin Profile */}
                <Link href="/profile" className="flex items-center gap-4 pl-4 border-l border-gray-100 group cursor-pointer">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-black text-gray-900 leading-none">{admin?.fullName || "Admin User"}</p>
                        <p className="text-[11px] font-bold text-gray-400 mt-1.5 truncate max-w-[150px]">{admin?.email || "admin@firstreport.com"}</p>
                    </div>
                    <div className="w-11 h-11 bg-[#2563EB] rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform duration-300 overflow-hidden">
                        {admin?.avatar ? (
                            <img src={getImageUrl(admin.avatar)} alt="Admin" className="w-full h-full object-cover" />
                        ) : (
                            <User size={20} strokeWidth={2.5} />
                        )}
                    </div>
                </Link>

            </div>

        </div>
    );
}
