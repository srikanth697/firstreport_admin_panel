"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
    Plus,
    Search,
    Eye,
    Edit2,
    Trash2,
    ToggleRight,
    ToggleLeft,
    ChevronDown,
    AlertTriangle,
    X,
    Loader2
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { fetchNewsApi, deleteNewsApi, toggleNewsStatusApi, fetchCategoriesApi, getImageUrl } from "@/services/api";

export default function NewsPage() {
    const router = useRouter();
    const [newsData, setNewsData] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [limit] = useState(10);

    // Filters
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [status, setStatus] = useState("");
    const [source, setSource] = useState("");

    const [deleteId, setDeleteId] = useState<string | null>(null);

    const fetchNews = useCallback(async () => {
        setLoading(true);
        try {
            const data = await fetchNewsApi({
                page,
                limit,
                search,
                category,
                status,
                source
            });
            const sortedNews = (data.news || []).sort((a: any, b: any) => {
                const statusA = (a.status || "").toLowerCase();
                const statusB = (b.status || "").toLowerCase();
                const activeA = statusA === 'published' || statusA === 'approved';
                const activeB = statusB === 'published' || statusB === 'approved';

                if (activeA && !activeB) return -1;
                if (!activeA && activeB) return 1;
                return 0;
            });
            setNewsData(sortedNews);
            setTotal(data.total);
        } catch (error) {
            console.error("Failed to fetch news:", error);
        } finally {
            setLoading(false);
        }
    }, [page, limit, search, category, status, source]);

    const fetchCategories = async () => {
        try {
            const data = await fetchCategoriesApi();
            setCategories(data.categories || []);
        } catch (error) {
            console.error("Failed to fetch categories:", error);
        }
    };

    useEffect(() => {
        fetchNews();
    }, [fetchNews]);

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleDeleteClick = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        setDeleteId(id);
    };

    const confirmDelete = async () => {
        if (deleteId) {
            try {
                await deleteNewsApi(deleteId);
                setDeleteId(null);
                fetchNews();
            } catch (error) {
                console.error("Failed to delete news:", error);
                alert("Failed to delete news article");
            }
        }
    };

    const toggleStatus = async (e: React.MouseEvent, id: string, currentStatus: string) => {
        e.stopPropagation();
        const newStatus = currentStatus.toLowerCase() === "published" ? "draft" : "published";
        try {
            await toggleNewsStatusApi(id, newStatus);
            fetchNews();
        } catch (error) {
            console.error("Failed to toggle status:", error);
        }
    };

    const handleRowClick = (id: string) => {
        router.push(`/news/${id}`);
    };

    return (
        <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700 relative">

            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2">
                <div>
                    <p className="text-gray-500 font-medium tracking-tight text-sm">
                        Manage all published and draft news articles
                    </p>
                </div>
                <Link href="/news/add">
                    <button className="flex items-center gap-2 bg-[#2563EB] text-white px-8 py-4 rounded-[18px] shadow-lg shadow-blue-500/30 hover:bg-blue-700 hover:scale-[1.02] active:scale-95 transition-all font-black text-sm">
                        <Plus size={20} strokeWidth={3} />
                        Add News
                    </button>
                </Link>
            </div>

            {/* Filters Card */}
            <div className="bg-white rounded-[24px] p-2 border border-border/50 shadow-card flex flex-col lg:flex-row items-center justify-between gap-4">
                <div className="flex-1 w-full lg:max-w-[700px] relative group px-2">
                    <Search size={20} className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" />
                    <input
                        type="text"
                        placeholder="Search articles..."
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                        className="w-full bg-transparent border-none rounded-2xl py-4 pl-14 pr-6 text-[15px] font-bold outline-none placeholder:text-gray-400 transition-all"
                    />
                </div>

                <div className="flex items-center gap-3 w-full lg:w-auto px-2 pb-2 lg:pb-0">
                    <div className="relative group flex-1 lg:flex-initial min-w-[140px]">
                        <select
                            value={category}
                            onChange={(e) => { setCategory(e.target.value); setPage(1); }}
                            className="w-full appearance-none bg-white border border-gray-100 rounded-[14px] py-3 pl-5 pr-12 text-[13px] font-bold text-gray-600 outline-none hover:bg-gray-50 transition-all cursor-pointer shadow-sm"
                        >
                            <option value="">All Categories</option>
                            {categories.map((cat) => (
                                <option key={cat._id} value={cat.slug || cat._id}>{cat.name}</option>
                            ))}
                        </select>
                        <ChevronDown size={14} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none group-hover:text-gray-600 transition-colors" />
                    </div>

                    <div className="relative group flex-1 lg:flex-initial min-w-[120px]">
                        <select
                            value={status}
                            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
                            className="w-full appearance-none bg-white border border-gray-100 rounded-[14px] py-3 pl-5 pr-12 text-[13px] font-bold text-gray-600 outline-none hover:bg-gray-50 transition-all cursor-pointer shadow-sm"
                        >
                            <option value="">All Status</option>
                            <option value="published">Published</option>
                            <option value="draft">Draft</option>
                        </select>
                        <ChevronDown size={14} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none group-hover:text-gray-600 transition-colors" />
                    </div>

                    <div className="relative group flex-1 lg:flex-initial min-w-[120px]">
                        <select
                            value={source}
                            onChange={(e) => { setSource(e.target.value); setPage(1); }}
                            className="w-full appearance-none bg-white border border-gray-100 rounded-[14px] py-3 pl-5 pr-12 text-[13px] font-bold text-gray-600 outline-none hover:bg-gray-50 transition-all cursor-pointer shadow-sm"
                        >
                            <option value="">All Sources</option>
                            <option value="Admin">Admin</option>
                            <option value="AI">AI</option>
                        </select>
                        <ChevronDown size={14} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none group-hover:text-gray-600 transition-colors" />
                    </div>
                </div>
            </div>

            {/* News Table */}
            <div className="bg-white rounded-[24px] border border-border/50 shadow-card overflow-hidden">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-gray-50/30 border-b border-gray-100">
                            <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-gray-400">Article</th>
                            <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-gray-400">Category</th>
                            <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-gray-400">Source</th>
                            <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-gray-400">Status</th>
                            <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-gray-400">Views</th>
                            <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-gray-400 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {loading ? (
                            <tr>
                                <td colSpan={6} className="px-8 py-20 text-center">
                                    <div className="flex flex-col items-center gap-3">
                                        <Loader2 className="w-10 h-10 text-primary animate-spin" />
                                        <p className="text-gray-500 font-bold">Loading news articles...</p>
                                    </div>
                                </td>
                            </tr>
                        ) : newsData.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-8 py-20 text-center text-gray-500 font-bold">
                                    No news articles found
                                </td>
                            </tr>
                        ) : (
                            newsData.map((item) => {
                                const status = item.status.toLowerCase();
                                const isActive = status === "published" || status === "approved";
                                const isScheduled = status === "scheduled";
                                return (
                                    <tr
                                        key={item._id}
                                        onClick={() => handleRowClick(item._id)}
                                        className="hover:bg-gray-50/20 transition-all group cursor-pointer border-b border-gray-50 last:border-0"
                                    >
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-14 h-14 rounded-[16px] overflow-hidden shadow-sm flex-shrink-0 border border-gray-100">
                                                    <img
                                                        src={getImageUrl(item.imageUrl || item.image || "")}
                                                        className="w-full h-full object-cover"
                                                        alt=""
                                                    />
                                                </div>
                                                <div className="min-w-0">
                                                    <h4 className="font-bold text-[#1E293B] leading-tight mb-1 group-hover:text-[#2563EB] transition-colors max-w-[400px] line-clamp-2 text-[15px] tracking-tight">
                                                        {typeof item.title === 'string' ? item.title : (item.title?.en || item.title?.hi || 'Untitled Article')}
                                                    </h4>
                                                    <p className="text-[12px] font-medium text-gray-400">
                                                        {new Date(item.createdAt).toISOString().split('T')[0]}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className="bg-[#EFF6FF] text-[#3B82F6] px-4 py-1.5 rounded-full text-[11px] font-bold tracking-tight">
                                                {(() => {
                                                    const categoryId = typeof item.category === 'string' ? item.category : item.category?._id;
                                                    const catObj = categories.find(c => c._id === categoryId || c.slug === categoryId);
                                                    const nameSource = catObj ? catObj.name : (item.category?.name || item.category);
                                                    if (!nameSource) return "Politics";
                                                    if (typeof nameSource === 'object') return nameSource.en || nameSource.hi || "Politics";
                                                    return nameSource || "Politics";
                                                })()}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className={`text-[13px] font-bold ${item.source === 'AI' ? 'text-[#A855F7]' : 'text-[#64748B]'}`}>
                                                {item.source || "Admin"}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-2.5" onClick={(e) => toggleStatus(e, item._id, item.status)}>
                                                {isActive ? (
                                                    <ToggleRight size={24} className="text-[#22C55E] hover:scale-110 transition-transform cursor-pointer" />
                                                ) : (
                                                    <ToggleLeft size={24} className="text-[#CBD5E1] hover:scale-110 transition-transform cursor-pointer" />
                                                )}
                                                <span className={`px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-tight 
                                                    ${isActive ? "bg-green-100 text-success" : ""}
                                                    ${isScheduled ? "bg-blue-100 text-blue-600" : ""}
                                                    ${!isActive && !isScheduled ? "bg-gray-100 text-gray-500" : ""}
                                                `}>
                                                    {item.status}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 font-semibold text-[#64748B] text-[13px]">
                                            {(item.views || 0).toLocaleString()}
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                                                <Link href={`/news/${item._id}`}>
                                                    <button className="p-2 hover:bg-blue-50 rounded-lg text-[#3B82F6] transition-all" title="View Details">
                                                        <Eye size={18} />
                                                    </button>
                                                </Link>
                                                <Link href={`/news/edit/${item._id}`}>
                                                    <button className="p-2 hover:bg-green-50 rounded-lg text-[#22C55E] transition-all" title="Edit">
                                                        <Edit2 size={18} />
                                                    </button>
                                                </Link>
                                                <button
                                                    onClick={(e) => handleDeleteClick(e, item._id)}
                                                    className="p-2 hover:bg-red-50 rounded-lg text-[#EF4444] transition-all"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>

                {/* Pagination Section */}
                {!loading && (
                    <div className="px-8 py-6 bg-gray-50/20 border-t border-gray-100 flex items-center justify-between">
                        <p className="text-sm font-bold text-gray-500">
                            Showing {newsData.length} of {total} articles
                        </p>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className="px-5 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-50 transition-all shadow-sm disabled:opacity-50"
                            >
                                Previous
                            </button>
                            <button className="w-10 h-10 bg-[#2563EB] text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-500/30">
                                {page}
                            </button>
                            <button
                                onClick={() => setPage(p => p + 1)}
                                disabled={newsData.length < limit}
                                className="px-5 py-2.5 bg-white border border-gray-100 rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-50 transition-all shadow-sm disabled:opacity-50"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Delete Confirmation Modal */}
            {deleteId && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-[24px] p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200 relative">
                        <button
                            onClick={() => setDeleteId(null)}
                            className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition-colors"
                        >
                            <X size={20} />
                        </button>

                        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center text-red-500 mb-6 mx-auto">
                            <AlertTriangle size={32} strokeWidth={2.5} />
                        </div>

                        <div className="text-center mb-8">
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">Delete News Article</h3>
                            <p className="text-gray-500 font-medium leading-relaxed">
                                Are you sure you want to delete this article?<br />
                                This action cannot be undone.
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setDeleteId(null)}
                                className="flex-1 py-3.5 border border-gray-200 rounded-xl font-bold text-gray-700 hover:bg-gray-50 transition-all bg-white"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDelete}
                                className="flex-1 py-3.5 bg-[#DC2626] text-white rounded-xl font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-500/20"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
