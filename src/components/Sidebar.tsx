"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Newspaper,
  FileText,
  Brain,
  Users,
  Sparkles,
  Bell,
  Folders,
  Settings,
  CircleUser,
  LogOut,
} from "lucide-react";
import { useEffect, useState } from "react";
import { fetchNotificationStatsApi } from "@/services/api";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchStats = async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (!token) return;

    try {
      const data = await fetchNotificationStatsApi();
      if (data && data.success) {
        setUnreadCount(data.stats?.unread || 0);
      }
    } catch (error: any) {
      // Only log if it's not a expected 401 (which is handled by interceptor)
      // and not a network error that we already know about
      if (error?.response?.status !== 401) {
        console.error("Failed to fetch notification stats for sidebar:", error.message || error);
      }
    }
  };

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (token) {
      fetchStats();
      // Poll for new notifications every 30 seconds
      const interval = setInterval(fetchStats, 30000);
      return () => clearInterval(interval);
    }
  }, [pathname]); // Re-check on route changes as well

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("admin");
    router.push("/login");
  };

  const menu = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { name: "News Management", icon: Newspaper, path: "/news" },
    { name: "User Submitted News", icon: FileText, path: "/user-news" },
    { name: "Quiz Management", icon: Brain, path: "/quiz" },
    { name: "Users Management", icon: Users, path: "/users" },
    { name: "AI News Management", icon: Sparkles, path: "/ai-news" },
    { name: "Notifications", icon: Bell, path: "/notifications", badge: unreadCount },
    { name: "Categories", icon: Folders, path: "/categories" },
    { name: "Settings", icon: Settings, path: "/settings" },
    { name: "Admin Profile", icon: CircleUser, path: "/profile" },
  ];

  return (
    <div className="w-[260px] h-full bg-white border-r border-gray-100 flex flex-col">

      {/* Logo Section */}
      <div className="flex items-center gap-3 p-6 pb-8">
        <div className="w-10 h-10 bg-[#2563EB] rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
          <Newspaper size={20} strokeWidth={2.5} />
        </div>
        <div>
          <h1 className="font-bold text-[#1E293B] text-lg leading-tight">First Report</h1>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Admin Panel</p>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-4 space-y-1 overflow-y-auto scrollbar-hide">
        {menu.map((item) => {
          const isActive = pathname === item.path;
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.path}
              className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-semibold transition-all duration-200 group ${isActive
                ? "bg-[#2563EB] text-white shadow-lg shadow-blue-500/30"
                : "text-[#475569] hover:bg-[#F1F5F9]"
                }`}
            >
              <Icon
                size={22}
                strokeWidth={isActive ? 2.5 : 2}
                className={isActive ? "text-white" : "text-[#475569] group-hover:text-[#2563EB] transition-colors"}
              />
              <span className="flex-1">{item.name}</span>
              {(item.badge ?? 0) > 0 && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${isActive ? "bg-white text-blue-600" : "bg-red-500 text-white shadow-lg shadow-red-500/20"
                  }`}>
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Logout Section */}
      <div className="p-4 mt-auto">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-4 text-[#DC2626] font-bold text-sm hover:bg-red-50 rounded-2xl transition-all active:scale-95 group"
        >
          <LogOut size={22} strokeWidth={2.5} className="group-hover:translate-x-1 transition-transform" />
          Logout
        </button>
      </div>
    </div>
  );
}
