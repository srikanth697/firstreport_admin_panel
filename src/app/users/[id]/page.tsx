"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
    ArrowLeft,
    Ban,
    CheckCircle2,
    Mail,
    Phone,
    Calendar,
    Newspaper,
    Trash2,
    Eye,
    ChevronRight,
    Loader2
} from "lucide-react";
import { fetchUserDetailsApi, blockUserApi, unblockUserApi, deleteUserApi } from "@/services/api";

export default function UserDetailPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;

    const [userData, setUserData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const data = await fetchUserDetailsApi(id);
            // Robust extraction
            const extractedUser = data.user || data.data || data;

            // Stats fallbacks
            if (extractedUser && !extractedUser.stats) {
                extractedUser.stats = {
                    totalSubmissions: extractedUser.totalSubmissions || extractedUser.postsCount || extractedUser.newsCount || 0,
                    approvedSubmissions: extractedUser.approvedSubmissions || extractedUser.approvedCount || 0
                };
            }

            // Submissions fallbacks
            if (extractedUser && (!extractedUser.submissions || !Array.isArray(extractedUser.submissions))) {
                extractedUser.submissions = extractedUser.news || extractedUser.articles || extractedUser.userSubmissions || [];
            }

            setUserData(extractedUser);
        } catch (error) {
            console.error("Failed to fetch user details:", error);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        if (id) fetchData();
    }, [id, fetchData]);

    const handleBlock = async () => {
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

    const handleUnblock = async () => {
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

    const handleDelete = async () => {
        if (!confirm("Are you sure you want to delete this user permanently? This action cannot be undone.")) return;
        setActionLoading(true);
        try {
            await deleteUserApi(id);
            router.push("/users");
        } catch (error) {
            console.error("Failed to delete user:", error);
            alert("Failed to delete user");
        } finally {
            setActionLoading(false);
        }
    };

    const getInitials = (name: string) => {
        if (!name) return "U";
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    };

    const formatDate = (dateStr: string) => {
        try {
            if (!dateStr) return "N/A";
            const date = new Date(dateStr);
            return date.toISOString().split('T')[0];
        } catch (e) {
            return dateStr || "N/A";
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px]">
                <Loader2 className="w-10 h-10 text-[#2563EB] animate-spin mb-4" />
                <p className="text-gray-500 font-bold">Loading profile...</p>
            </div>
        );
    }

    if (!userData) {
        return (
            <div className="p-12 text-center">
                <p className="text-gray-500 font-bold text-lg">User not found</p>
                <button
                    onClick={() => router.push("/users")}
                    className="mt-4 text-blue-600 font-bold hover:underline"
                >
                    Back to Users
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto pb-12 animate-in fade-in duration-500">
            {/* Top Navigation & Actions */}
            <div className="flex items-center justify-between mb-8 pt-8">
                <button
                    onClick={() => router.push("/users")}
                    className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors font-bold group"
                >
                    <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                    <span>Back to Users Management</span>
                </button>

                <div className="flex gap-4">
                    {userData.status === "active" ? (
                        <button
                            onClick={handleBlock}
                            disabled={actionLoading}
                            className="flex items-center gap-2 px-5 py-2.5 bg-[#D97706] text-white rounded-xl font-bold hover:bg-[#B45309] transition-all shadow-lg shadow-amber-500/10"
                        >
                            <Ban size={18} />
                            <span>Block User</span>
                        </button>
                    ) : (
                        <button
                            onClick={handleUnblock}
                            disabled={actionLoading}
                            className="flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-all shadow-lg shadow-green-500/10"
                        >
                            <CheckCircle2 size={18} />
                            <span>Unblock User</span>
                        </button>
                    )}
                    <button
                        onClick={handleDelete}
                        disabled={actionLoading}
                        className="flex items-center gap-2 px-5 py-2.5 bg-[#EF4444] text-white rounded-xl font-bold hover:bg-[#DC2626] transition-all shadow-lg shadow-red-500/10"
                    >
                        <Trash2 size={18} />
                        <span>Delete User</span>
                    </button>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
                {/* Left Column - Profile Details */}
                <div className="lg:w-[320px] shrink-0">
                    <div className="bg-white rounded-[32px] p-8 border border-gray-100 shadow-sm flex flex-col items-center">
                        <div className="w-24 h-24 bg-[#2563EB] rounded-full flex items-center justify-center text-white text-3xl font-black shadow-2xl shadow-blue-500/30 mb-6 border-4 border-white">
                            {getInitials(userData.fullName)}
                        </div>
                        <h2 className="text-xl font-black text-gray-900 mb-2 truncate max-w-full">{userData.fullName}</h2>
                        <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${userData.status === "active" ? "bg-green-100/80 text-green-600" : "bg-red-100/80 text-red-600"
                            }`}>
                            {userData.status}
                        </span>

                        <div className="mt-10 w-full space-y-2">
                            <div className="p-4 bg-gray-50/50 rounded-2xl flex items-center gap-4 group hover:bg-white border border-transparent hover:border-gray-100 transition-all">
                                <Mail size={16} className="text-gray-400 group-hover:text-blue-500 transition-colors" />
                                <div className="min-w-0">
                                    <p className="text-[9px] uppercase tracking-widest font-black text-gray-400 mb-0.5">Email</p>
                                    <p className="text-[11px] font-bold text-gray-700 truncate">{userData.email}</p>
                                </div>
                            </div>
                            <div className="p-4 bg-gray-50/50 rounded-2xl flex items-center gap-4 group hover:bg-white border border-transparent hover:border-gray-100 transition-all">
                                <Phone size={16} className="text-gray-400 group-hover:text-blue-500 transition-colors" />
                                <div className="min-w-0">
                                    <p className="text-[9px] uppercase tracking-widest font-black text-gray-400 mb-0.5">Mobile</p>
                                    <p className="text-[11px] font-bold text-gray-700">{userData.phone || "+1 (555) 234-5678"}</p>
                                </div>
                            </div>
                            <div className="p-4 bg-gray-50/50 rounded-2xl flex items-center gap-4 group hover:bg-white border border-transparent hover:border-gray-100 transition-all">
                                <Calendar size={16} className="text-gray-400 group-hover:text-blue-500 transition-colors" />
                                <div className="min-w-0">
                                    <p className="text-[9px] uppercase tracking-widest font-black text-gray-400 mb-0.5">Joined</p>
                                    <p className="text-[11px] font-bold text-gray-700">{formatDate(userData.createdAt)}</p>
                                </div>
                            </div>
                        </div>

                        <div className="mt-10 w-full pt-8 border-t border-gray-100 flex items-center justify-around text-center">
                            <div>
                                <p className="text-2xl font-black text-gray-900">{userData.stats?.totalSubmissions || 0}</p>
                                <p className="text-[9px] uppercase tracking-widest font-black text-gray-400 mt-1">Submissions</p>
                            </div>
                            <div className="w-[1px] h-8 bg-gray-100"></div>
                            <div>
                                <p className="text-2xl font-black text-gray-900">{userData.stats?.approvedSubmissions || 0}</p>
                                <p className="text-[9px] uppercase tracking-widest font-black text-gray-400 mt-1">Approved</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column - Submissions List */}
                <div className="flex-1">
                    <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm p-10 min-h-[600px]">
                        <h3 className="text-xl font-black text-gray-900 mb-10">Submitted News</h3>

                        <div className="space-y-4">
                            {(!userData.submissions || userData.submissions.length === 0) ? (
                                <div className="flex flex-col items-center justify-center py-24 bg-gray-50/50 rounded-[40px] border-2 border-dashed border-gray-200">
                                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-6">
                                        <Newspaper className="w-8 h-8 text-gray-200" />
                                    </div>
                                    <p className="text-gray-400 font-bold text-lg">No submissions found</p>
                                </div>
                            ) : (
                                userData.submissions.map((item: any, idx: number) => (
                                    <div
                                        key={idx}
                                        className="group bg-white border border-gray-100 hover:border-blue-100 rounded-[24px] p-6 transition-all hover:shadow-xl hover:shadow-blue-500/5 flex items-center justify-between"
                                    >
                                        <div className="flex-1 mr-8">
                                            <h4 className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors mb-2 text-sm">
                                                {item.title}
                                            </h4>
                                            <div className="flex items-center gap-6 text-[10px] font-black uppercase tracking-widest">
                                                <span className="text-gray-400">{new Date(item.date || item.createdAt).toISOString().split('T')[0]}</span>
                                                <span className={`px-3 py-1 rounded-full ${(item.status || "").toLowerCase() === 'approved' ? 'bg-green-50 text-green-600' :
                                                        (item.status || "").toLowerCase() === 'pending' ? 'bg-amber-50 text-amber-600' :
                                                            'bg-red-50 text-red-600'
                                                    }`}>
                                                    {item.status}
                                                </span>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => router.push(`/user-news?search=${encodeURIComponent(item.title)}`)}
                                            className="text-blue-600 font-black text-xs hover:underline decoration-2 underline-offset-8 transition-all"
                                        >
                                            View
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
