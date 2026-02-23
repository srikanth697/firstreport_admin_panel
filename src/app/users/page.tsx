"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
    Users,
    Search,
    ShieldAlert,
    Trash2,
    Eye,
    X,
    CheckCircle2,
    Ban,
    UserCheck,
    Briefcase,
    ChevronDown,
    Loader2
} from "lucide-react";
import { fetchUsersApi, fetchUserStatsApi, blockUserApi, unblockUserApi, deleteUserApi } from "@/services/api";

export default function UsersPage() {
    const router = useRouter();
    const [users, setUsers] = useState<any[]>([]);
    const [stats, setStats] = useState({ total: 0, active: 0, blocked: 0 });
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("all");
    const [limit] = useState(10);

    const fetchData = React.useCallback(async () => {
        setLoading(true);
        try {
            const statusParam = status === "all" ? undefined : status.toLowerCase();
            const [usersData, statsData] = await Promise.all([
                fetchUsersApi({ page, limit, search, status: statusParam }),
                fetchUserStatsApi()
            ]);

            setUsers(usersData.users || []);
            setTotalPages(Math.ceil((usersData.total || 0) / limit));
            setStats(statsData.stats || { total: 0, active: 0, blocked: 0 });
        } catch (error) {
            console.error("Failed to fetch users:", error);
        } finally {
            setLoading(false);
        }
    }, [page, limit, search, status]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleBlock = async (id: string) => {
        if (!confirm("Are you sure you want to block this user?")) return;
        setActionLoading(true);
        try {
            await blockUserApi(id);
            await fetchData();
        } catch (error) {
            console.error("Failed to block user:", error);
            alert("Failed to block user");
        } finally {
            setActionLoading(false);
        }
    };

    const handleUnblock = async (id: string) => {
        setActionLoading(true);
        try {
            await unblockUserApi(id);
            await fetchData();
        } catch (error) {
            console.error("Failed to unblock user:", error);
            alert("Failed to unblock user");
        } finally {
            setActionLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this user permanently? This action cannot be undone.")) return;
        setActionLoading(true);
        try {
            await deleteUserApi(id);
            await fetchData();
        } catch (error) {
            console.error("Failed to delete user:", error);
            alert("Failed to delete user");
        } finally {
            setActionLoading(false);
        }
    };

    const openDetails = (id: string) => {
        router.push(`/users/${id}`);
    };

    const getInitials = (name: string) => {
        if (!name) return "U";
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    };

    return (
        <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">

            {/* Header */}
            <div className="pt-2">
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                    Users Management
                </h1>
                <p className="text-gray-500 mt-1 text-sm font-medium">
                    Manage and moderate user accounts
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-[20px] p-6 shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <p className="text-gray-500 text-sm font-medium">Total Users</p>
                        <h3 className="text-3xl font-bold text-gray-900 mt-1">{stats.total}</h3>
                    </div>
                    <div className="w-12 h-12 bg-[#2563EB] rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                        <Users size={24} strokeWidth={2.5} />
                    </div>
                </div>
                <div className="bg-white rounded-[20px] p-6 shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <p className="text-gray-500 text-sm font-medium">Active Users</p>
                        <h3 className="text-3xl font-bold text-green-500 mt-1">{stats.active}</h3>
                    </div>
                    <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center text-green-500">
                        <UserCheck size={24} strokeWidth={2.5} />
                    </div>
                </div>
                <div className="bg-white rounded-[20px] p-6 shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <p className="text-gray-500 text-sm font-medium">Blocked Users</p>
                        <h3 className="text-3xl font-bold text-red-500 mt-1">{stats.blocked}</h3>
                    </div>
                    <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center text-red-500">
                        <Ban size={24} strokeWidth={2.5} />
                    </div>
                </div>
            </div>

            {/* Search & Filter */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                    <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by name, email or phone..."
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                        className="w-full bg-white border border-gray-200 rounded-xl py-3 pl-12 pr-4 text-sm outline-none focus:border-[#2563EB] transition-all"
                    />
                </div>
                <div className="relative min-w-[140px]">
                    <select
                        value={status}
                        onChange={(e) => { setStatus(e.target.value); setPage(1); }}
                        className="w-full appearance-none bg-white border border-gray-200 rounded-xl py-3 pl-4 pr-10 text-sm font-medium text-gray-700 outline-none focus:border-[#2563EB] cursor-pointer"
                    >
                        <option value="all">All Status</option>
                        <option value="active">Active</option>
                        <option value="blocked">Blocked</option>
                        <option value="inactive">Inactive</option>
                    </select>
                    <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
            </div>

            <div className="overflow-x-auto relative min-h-[400px]">
                {loading && (
                    <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] z-10 flex items-center justify-center">
                        <Loader2 className="w-8 h-8 text-[#2563EB] animate-spin" />
                    </div>
                )}
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-gray-100">
                            <th className="py-4 text-xs font-bold text-gray-900 uppercase tracking-wide w-[25%] pl-2">User</th>
                            <th className="py-4 text-xs font-bold text-gray-900 uppercase tracking-wide w-[20%]">Email</th>
                            <th className="py-4 text-xs font-bold text-gray-900 uppercase tracking-wide w-[15%]">Phone</th>
                            <th className="py-4 text-xs font-bold text-gray-900 uppercase tracking-wide w-[10%] text-center">Status</th>
                            <th className="py-4 text-xs font-bold text-gray-900 uppercase tracking-wide w-[15%] text-center">Joined</th>
                            <th className="py-4 text-xs font-bold text-gray-900 uppercase tracking-wide w-[15%] text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {users.length === 0 && !loading ? (
                            <tr>
                                <td colSpan={6} className="py-12 text-center text-gray-500 font-bold">
                                    No users found matching your search.
                                </td>
                            </tr>
                        ) : (
                            users.map((user) => (
                                <tr key={user._id} className="hover:bg-gray-50/50 transition-all group">
                                    <td className="py-4 pl-2">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-[#2563EB] rounded-full flex items-center justify-center text-white font-bold text-sm">
                                                {getInitials(user.fullName)}
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-gray-900 text-sm">{user.fullName}</h4>
                                                <p className="text-xs text-gray-500 font-medium">{user.postsCount || 0} posts</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-4">
                                        <span className="text-sm font-medium text-gray-700">{user.email}</span>
                                    </td>
                                    <td className="py-4">
                                        <span className="text-sm font-medium text-gray-500">{user.phone}</span>
                                    </td>
                                    <td className="py-4 text-center">
                                        <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold capitalize ${user.status === "active"
                                            ? "bg-green-100 text-green-600"
                                            : "bg-red-100 text-red-600"
                                            }`}>
                                            {user.status}
                                        </span>
                                    </td>
                                    <td className="py-4 text-center">
                                        <span className="text-sm font-medium text-gray-500">
                                            {new Date(user.createdAt).toLocaleDateString()}
                                        </span>
                                    </td>
                                    <td className="py-4 text-center">
                                        <div className="flex items-center justify-center gap-3">
                                            <button
                                                onClick={() => openDetails(user._id)}
                                                className="text-[#2563EB] hover:bg-blue-50 p-1.5 rounded-lg transition-colors"
                                                title="View Profile"
                                            >
                                                <Eye size={18} />
                                            </button>

                                            {user.status === "active" ? (
                                                <button
                                                    onClick={() => handleBlock(user._id)}
                                                    className="text-amber-500 hover:bg-amber-50 p-1.5 rounded-lg transition-colors"
                                                    title="Block User"
                                                >
                                                    <Ban size={18} />
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => handleUnblock(user._id)}
                                                    className="text-green-500 hover:bg-green-50 p-1.5 rounded-lg transition-colors"
                                                    title="Unblock User"
                                                >
                                                    <CheckCircle2 size={18} />
                                                </button>
                                            )}

                                            <button
                                                onClick={() => handleDelete(user._id)}
                                                className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition-colors"
                                                title="Delete User"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-between py-6 px-2 border-t border-gray-50 mt-2">
                    <p className="text-xs font-bold text-gray-500">
                        Page <span className="text-gray-900">{page}</span> of {totalPages}
                    </p>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            disabled={page === 1}
                            className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold disabled:opacity-50 hover:bg-gray-50 transition-all"
                        >
                            Previous
                        </button>
                        <button
                            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                            disabled={page === totalPages}
                            className="px-4 py-2 bg-[#2563EB] text-white rounded-xl text-xs font-bold disabled:opacity-50 hover:bg-blue-700 transition-all shadow-md shadow-blue-500/20"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
