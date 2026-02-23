"use client";

import Sidebar from "@/components/Sidebar";
import { Bell, Search, ChevronDown, LogOut, Settings, User, Menu } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const router = useRouter();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Close sidebar when route changes on mobile
    useEffect(() => {
        setIsSidebarOpen(false);
    }, [pathname]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("admin");
        router.push("/login");
    };

    const getPageTitle = (path: string) => {
        if (path === "/dashboard") return "Dashboard";
        if (path === "/news") return "News Management";
        if (path === "/news/add") return "Add News";
        if (path.startsWith("/news/edit")) return "Edit News";
        if (path.startsWith("/news/")) return "News Details";
        if (path === "/user-news") return "User Submitted News";
        if (path === "/quiz") return "Quiz Management";
        if (path === "/users") return "Users Management";
        if (path === "/ai-news") return "AI News Management";
        if (path === "/notifications") return "Notifications";
        if (path === "/categories") return "Categories";
        if (path === "/settings") return "Settings";
        if (path === "/profile") return "Admin Profile";
        return "Dashboard";
    };

    const pageTitle = getPageTitle(pathname);

    return (
        <div className="flex h-screen bg-[#F8FAFC] overflow-hidden">

            {/* Mobile Sidebar Overlay */}
            <div
                className={`fixed inset-0 bg-black/50 z-40 md:hidden transition-opacity duration-300 ${isSidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}
                onClick={() => setIsSidebarOpen(false)}
            />

            {/* Sidebar Wrapper */}
            <div className={`fixed inset-y-0 left-0 z-50 w-[260px] transition-transform duration-300 md:relative md:translate-x-0 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
                <Sidebar />
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col overflow-hidden w-full">
                {/* Header */}
                <header className="bg-white border-b border-gray-100 px-4 md:px-8 py-4 flex items-center justify-between z-20">

                    {/* Screen Name & Search */}
                    <div className="flex items-center gap-4 md:gap-8 flex-1">
                        <button
                            onClick={() => setIsSidebarOpen(true)}
                            className="md:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                        >
                            <Menu size={24} />
                        </button>

                        <h2 className="text-xl md:text-2xl font-bold text-[#1E293B] tracking-tight">{pageTitle}</h2>

                        <div className="relative max-w-md w-full hidden md:block opacity-50 hover:opacity-100 transition-opacity">
                            <Search
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                size={18}
                            />
                            <input
                                type="text"
                                placeholder="Search..."
                                className="w-full pl-11 pr-4 py-2.5 bg-[#F8FAFC] border border-transparent rounded-xl text-sm focus:outline-none focus:border-[#2563EB] focus:bg-white transition-all"
                            />
                        </div>
                    </div>

                    {/* Right Section */}
                    <div className="flex items-center gap-3 md:gap-6 ml-4">
                        {/* Notifications */}
                        <Link href="/notifications">
                            <button className="relative p-2.5 hover:bg-[#F1F5F9] rounded-xl transition-colors group">
                                <Bell size={22} className="text-[#475569] group-hover:text-[#2563EB] transition-colors" />
                                <span className="absolute top-2 right-2.5 w-2 h-2 bg-[#DC2626] rounded-full border border-white"></span>
                            </button>
                        </Link>

                        {/* Admin Avatar Dropdown */}
                        <div className="relative" ref={dropdownRef}>
                            <button
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className="flex items-center gap-3 pl-4 border-l border-gray-200 hover:opacity-80 transition-opacity"
                            >
                                <div className="text-right hidden sm:block">
                                    <p className="text-sm font-semibold text-[#1E293B]">Admin User</p>
                                    <p className="text-xs text-gray-500">Administrator</p>
                                </div>
                                <div className="w-10 h-10 bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/20">
                                    A
                                </div>
                                <ChevronDown size={16} className={`text-gray-400 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {/* Dropdown Menu */}
                            {isDropdownOpen && (
                                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 p-2 animate-in fade-in slide-in-from-top-2 duration-200 z-50">
                                    <div className="px-3 py-2 border-b border-gray-50 mb-1">
                                        <p className="text-sm font-bold text-gray-800">Admin Account</p>
                                        <p className="text-xs text-gray-400">admin@firstreport.com</p>
                                    </div>

                                    <Link href="/profile" onClick={() => setIsDropdownOpen(false)}>
                                        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 text-gray-700 hover:text-[#2563EB] transition-colors cursor-pointer">
                                            <User size={18} />
                                            <span className="text-sm font-medium">Profile</span>
                                        </div>
                                    </Link>

                                    <Link href="/settings" onClick={() => setIsDropdownOpen(false)}>
                                        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 text-gray-700 hover:text-[#2563EB] transition-colors cursor-pointer">
                                            <Settings size={18} />
                                            <span className="text-sm font-medium">Settings</span>
                                        </div>
                                    </Link>

                                    <div className="h-px bg-gray-50 my-1"></div>

                                    <button
                                        onClick={handleLogout}
                                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-red-50 text-[#DC2626] transition-colors"
                                    >
                                        <LogOut size={18} />
                                        <span className="text-sm font-medium">Logout</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto p-4 md:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
