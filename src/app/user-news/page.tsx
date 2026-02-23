"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
    Eye,
    CheckCircle2,
    XCircle,
    AlertTriangle,
    Search,
    X,
    Check,
    Loader2,
    ChevronLeft,
    ChevronRight
} from "lucide-react";
import {
    fetchSubmissionsApi,
    fetchSubmissionStatsApi,
    approveSubmissionApi,
    rejectSubmissionApi,
    markSubmissionFakeApi,
    getImageUrl
} from "@/services/api";

export default function UserSubmittedNewsPage() {
    const [submissions, setSubmissions] = useState<any[]>([]);
    const [stats, setStats] = useState({
        pending: 0,
        approved: 0,
        rejected: 0,
        fake: 0
    });
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [limit] = useState(10);
    const [currentStatus, setCurrentStatus] = useState("approved");
    const [search, setSearch] = useState("");

    const [selectedItem, setSelectedItem] = useState<any>(null);
    const [modalType, setModalType] = useState<"view" | "approve" | "reject" | "fake" | null>(null);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [submissionsData, statsData] = await Promise.all([
                fetchSubmissionsApi({
                    status: currentStatus === 'approved' ? 'published' : currentStatus,
                    page,
                    limit,
                    search
                }),
                fetchSubmissionStatsApi()
            ]);

            // Extremely robust data extraction
            let list = [];
            if (Array.isArray(submissionsData)) {
                list = submissionsData;
            } else if (submissionsData) {
                // Secondary extraction: Check many possible keys
                list = submissionsData.submissions ||
                    submissionsData.data ||
                    submissionsData.items ||
                    submissionsData.list ||
                    submissionsData.results ||
                    submissionsData[currentStatus] || // e.g. .approved
                    submissionsData[currentStatus + 'Submissions'] ||
                    [];

                // Final discovery: If still empty, look for ANY array with data
                if (list.length === 0) {
                    const arrayKey = Object.keys(submissionsData).find(key =>
                        Array.isArray(submissionsData[key]) && submissionsData[key].length > 0
                    );
                    if (arrayKey) list = submissionsData[arrayKey];
                }
            }

            // Fallback filtering: Only filter if it doesn't drain the entire list
            if (list.length > 0) {
                const filtered = list.filter((item: any) => {
                    const status = item.status && item.status.toString().toLowerCase();
                    const target = currentStatus.toLowerCase();
                    return status === target || (target === 'approved' && status === 'published');
                });

                // If filtering finds items, use it. 
                // If filter finds nothing but original list has data, trust original list (API might have handled it)
                if (filtered.length > 0) {
                    list = filtered;
                }
            }

            // Sort to show approved/published first
            const sortedList = [...list].sort((a: any, b: any) => {
                const statusA = (a.status || "").toLowerCase();
                const statusB = (b.status || "").toLowerCase();
                const isApprovedA = statusA === 'approved' || statusA === 'published';
                const isApprovedB = statusB === 'approved' || statusB === 'published';
                if (isApprovedA && !isApprovedB) return -1;
                if (!isApprovedA && isApprovedB) return 1;
                return 0;
            });

            setSubmissions(sortedList);

            const totalFromStats = (statsData.stats?.[currentStatus] || statsData.data?.[currentStatus] || statsData?.[currentStatus]);

            const totalCount = submissionsData.total ||
                submissionsData.count ||
                submissionsData.totalCount ||
                totalFromStats ||
                (Array.isArray(submissionsData) ? submissionsData.length : list.length) ||
                0;
            setTotal(totalCount);

            setStats(statsData.stats || statsData.data || (statsData.pending !== undefined ? statsData : null) || { pending: 0, approved: 0, rejected: 0, fake: 0 });
        } catch (error) {
            console.error("Failed to fetch data:", error);
        } finally {
            setLoading(false);
        }
    }, [currentStatus, page, limit, search]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleAction = (item: any, type: "view" | "approve" | "reject" | "fake") => {
        setSelectedItem(item);
        setModalType(type);
    };

    const confirmAction = async () => {
        if (!selectedItem || !modalType || modalType === "view") return;

        setActionLoading(true);
        try {
            if (modalType === "approve") {
                await approveSubmissionApi(selectedItem._id);
            } else if (modalType === "reject") {
                await rejectSubmissionApi(selectedItem._id);
            } else if (modalType === "fake") {
                await markSubmissionFakeApi(selectedItem._id);
            }

            closeModal();
            fetchData();
        } catch (error: any) { // Improved error logging
            console.error(`Failed to ${modalType} submission:`, error);
            alert(`Failed to ${modalType} submission: ${error.message || 'Unknown error'}`);
        } finally {
            setActionLoading(false);
        }
    };

    const closeModal = () => {
        setSelectedItem(null);
        setModalType(null);
    };


    const getModalContent = () => {
        switch (modalType) {
            case "approve":
                return {
                    title: "Approve Submission",
                    text: "Approving this will automatically publish it as a news article. Proceed?",
                    icon: <CheckCircle2 size={32} className="text-success" />,
                    bg: "bg-green-50",
                    btnBg: "bg-success hover:bg-green-700",
                    btnText: "Approve & Publish"
                };
            case "reject":
                return {
                    title: "Reject Submission",
                    text: "Are you sure you want to reject this submission? The user will be notified.",
                    icon: <XCircle size={32} className="text-danger" />,
                    bg: "bg-red-50",
                    btnBg: "bg-danger hover:bg-red-700",
                    btnText: "Reject Submission"
                };
            case "fake":
                return {
                    title: "Mark as Fake",
                    text: "This will flag the submission and user account for spreading misinformation. Proceed?",
                    icon: <AlertTriangle size={32} className="text-orange-500" />,
                    bg: "bg-orange-50",
                    btnBg: "bg-orange-500 hover:bg-orange-600",
                    btnText: "Mark as Fake"
                };
            default:
                return null;
        }
    };

    const modalContent = getModalContent();

    return (
        <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700 relative">

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between pt-2 gap-4">
                <div>
                    <h1 className="text-2xl font-black text-gray-900 tracking-tight">
                        User Submitted News
                    </h1>
                    <p className="text-gray-500 font-bold tracking-tight mt-1">
                        Review and moderate news submissions from your community
                    </p>
                </div>
            </div>

            {/* Stat Cards - Interactive Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div
                    onClick={() => { setCurrentStatus('approved'); setPage(1); }}
                    className={`bg-white rounded-[24px] p-6 border border-border/50 shadow-card flex items-center justify-between group hover:shadow-lg transition-all cursor-pointer ${currentStatus === 'approved' ? 'ring-2 ring-success bg-green-50/10' : ''}`}
                >
                    <div>
                        <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">Approved</p>
                        <h2 className="text-3xl font-black text-success mt-1">{stats.approved}</h2>
                    </div>
                    <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center text-success">
                        <CheckCircle2 size={22} strokeWidth={2.5} />
                    </div>
                </div>
                <div
                    onClick={() => { setCurrentStatus('pending'); setPage(1); }}
                    className={`bg-white rounded-[24px] p-6 border border-border/50 shadow-card flex items-center justify-between group hover:shadow-lg transition-all cursor-pointer ${currentStatus === 'pending' ? 'ring-2 ring-amber-500 bg-amber-50/10' : ''}`}
                >
                    <div>
                        <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">Pending Review</p>
                        <h2 className="text-3xl font-black text-amber-500 mt-1">{stats.pending}</h2>
                    </div>
                    <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-500">
                        <Eye size={22} strokeWidth={2.5} />
                    </div>
                </div>
                <div
                    onClick={() => { setCurrentStatus('rejected'); setPage(1); }}
                    className={`bg-white rounded-[24px] p-6 border border-border/50 shadow-card flex items-center justify-between group hover:shadow-lg transition-all cursor-pointer ${currentStatus === 'rejected' ? 'ring-2 ring-danger bg-red-50/10' : ''}`}
                >
                    <div>
                        <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">Rejected</p>
                        <h2 className="text-3xl font-black text-danger mt-1">{stats.rejected}</h2>
                    </div>
                    <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center text-danger">
                        <XCircle size={22} strokeWidth={2.5} />
                    </div>
                </div>
                <div
                    onClick={() => { setCurrentStatus('fake'); setPage(1); }}
                    className={`bg-white rounded-[24px] p-6 border border-border/50 shadow-card flex items-center justify-between group hover:shadow-lg transition-all cursor-pointer ${currentStatus === 'fake' ? 'ring-2 ring-orange-500 bg-orange-50/10' : ''}`}
                >
                    <div>
                        <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">Marked Fake</p>
                        <h2 className="text-3xl font-black text-orange-500 mt-1">{stats.fake}</h2>
                    </div>
                    <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500">
                        <AlertTriangle size={22} strokeWidth={2.5} />
                    </div>
                </div>
            </div>

            {/* Search Bar - Matching Figma Placement */}
            <div className="bg-white rounded-[24px] p-4 border border-border/50 shadow-card">
                <div className="relative">
                    <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search submissions..."
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                        className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl py-3 pl-12 pr-4 text-sm font-bold outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all placeholder:text-gray-400"
                    />
                </div>
            </div>

            {/* Submissions Table - Exact Figma Layout */}
            <div className="bg-white rounded-[24px] border border-border/50 shadow-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[1000px]">
                        <thead>
                            <tr className="bg-gray-50/30 border-b border-gray-100">
                                <th className="px-8 py-5 text-[11px] font-black text-gray-800 uppercase tracking-widest">User</th>
                                <th className="px-8 py-5 text-[11px] font-black text-gray-800 uppercase tracking-widest">News Title</th>
                                <th className="px-8 py-5 text-[11px] font-black text-gray-800 uppercase tracking-widest">Media</th>
                                <th className="px-8 py-5 text-[11px] font-black text-gray-800 uppercase tracking-widest">AI Detection</th>
                                <th className="px-8 py-5 text-[11px] font-black text-gray-800 uppercase tracking-widest">Status</th>
                                <th className="px-8 py-5 text-[11px] font-black text-gray-800 uppercase tracking-widest">Date</th>
                                <th className="px-8 py-5 text-[11px] font-black text-gray-800 uppercase tracking-widest text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="px-8 py-32 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <Loader2 className="w-12 h-12 text-primary animate-spin" />
                                            <p className="text-gray-400 font-black uppercase tracking-widest text-sm">Syncing Records...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : submissions.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-8 py-32 text-center">
                                        <div className="flex flex-col items-center gap-2">
                                            <p className="text-gray-500 text-xl font-black">No submissions found</p>
                                            <p className="text-gray-400 font-bold">There are currently no items in {currentStatus} status.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                submissions.map((item) => {
                                    const isApproved = item.status === 'approved' || item.status === 'published';
                                    return (
                                        <tr
                                            key={item._id}
                                            className="hover:bg-gray-50/50 transition-all group"
                                        >
                                            <td className="px-8 py-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-[#2563EB] rounded-full flex items-center justify-center text-white text-xs font-black shadow-lg shadow-blue-500/20">
                                                        {(item.author?.fullName || item.user?.name || "U").substring(0, 2).toUpperCase()}
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className="font-black text-gray-900 text-sm whitespace-nowrap">
                                                            {item.author?.fullName || item.user?.name || "Anonymous User"}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-5">
                                                <div className="max-w-[280px]">
                                                    <p className="font-bold text-gray-800 text-sm leading-tight group-hover:text-primary transition-colors line-clamp-2 uppercase">
                                                        {typeof item.title === 'string' ? item.title : (item.title?.en || "Untitled Article")}
                                                    </p>
                                                </div>
                                            </td>
                                            <td className="px-8 py-5">
                                                <div className="relative group/img cursor-pointer" onClick={() => handleAction(item, 'view')}>
                                                    <img
                                                        src={getImageUrl(item.imageUrl || item.image || item.media || "")} // Used getImageUrl and added fallbacks
                                                        className="w-16 h-12 rounded-xl object-cover shadow-sm border border-gray-100 group-hover/img:scale-110 transition-transform"
                                                    />
                                                </div>
                                            </td>
                                            <td className="px-8 py-5">
                                                <div className="inline-flex flex-col">
                                                    <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-wider self-start ${(item.aiDetection === "Real" || item.aiScore > 0.8) ? "bg-green-50 text-success" : "bg-red-50 text-danger"
                                                        }`}>
                                                        {item.aiDetection || (item.aiScore > 0.8 ? "Real" : "Review Needed")}
                                                    </span>
                                                    <span className="text-[10px] font-bold text-gray-400 mt-1 ml-1">
                                                        {item.aiScore ? `${(item.aiScore * 100).toFixed(0)}% confidence` : "Analyzing..."}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-5">
                                                <span className={`
                                                px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-tight
                                                ${item.status === 'pending' ? 'bg-amber-100 text-amber-600' : ''}
                                                ${(item.status === 'approved' || item.status === 'published') ? 'bg-green-100 text-success' : ''}
                                                ${item.status === 'rejected' ? 'bg-red-100 text-red-600' : ''}
                                                ${item.status === 'fake' ? 'bg-orange-100 text-orange-600' : ''}
                                            `}>
                                                    {item.status === 'published' ? 'approved' : item.status}
                                                </span>
                                            </td>
                                            <td className="px-8 py-5 text-sm font-bold text-gray-500 whitespace-nowrap">
                                                {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "Unknown"}
                                            </td>
                                            <td className="px-8 py-5">
                                                <div className="flex items-center justify-end gap-2 px-2">
                                                    <button
                                                        onClick={() => handleAction(item, 'view')}
                                                        className="p-2.5 bg-gray-50 hover:bg-white border border-transparent hover:border-blue-200 text-[#2563EB] rounded-xl transition-all shadow-sm group/btn"
                                                        title="View Details"
                                                    >
                                                        <Eye size={18} className="group-hover/btn:scale-110" />
                                                    </button>
                                                    {item.status === 'pending' && (
                                                        <>
                                                            <button
                                                                onClick={() => handleAction(item, 'approve')}
                                                                className="p-2.5 bg-gray-50 hover:bg-white border border-transparent hover:border-green-200 text-success rounded-xl transition-all shadow-sm group/btn"
                                                                title="Approve & Publish"
                                                            >
                                                                <CheckCircle2 size={18} className="group-hover/btn:scale-110" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleAction(item, 'reject')}
                                                                className="p-2.5 bg-gray-50 hover:bg-white border border-transparent hover:border-red-200 text-danger rounded-xl transition-all shadow-sm group/btn"
                                                                title="Reject"
                                                            >
                                                                <XCircle size={18} className="group-hover/btn:scale-110" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleAction(item, 'fake')}
                                                                className="p-2.5 bg-gray-50 hover:bg-white border border-transparent hover:border-orange-200 text-orange-500 rounded-xl transition-all shadow-sm group/btn"
                                                                title="Mark as Fake"
                                                            >
                                                                <AlertTriangle size={18} className="group-hover/btn:scale-110" />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {!loading && total > 0 && (
                    <div className="px-8 py-6 bg-gray-50/20 border-t border-gray-100 flex items-center justify-between">
                        <p className="text-sm font-bold text-gray-500 tracking-tight">
                            Showing <span className="text-gray-900">{(page - 1) * limit + 1}</span> to <span className="text-gray-900">{Math.min(page * limit, total)}</span> of <span className="text-gray-900">{total}</span> submissions
                        </p>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                                disabled={page === 1}
                                className="p-2.5 rounded-xl border border-gray-200 text-gray-500 hover:bg-white transition-all disabled:opacity-50"
                            >
                                <ChevronLeft size={18} strokeWidth={2.5} />
                            </button>
                            <div className="flex items-center gap-1">
                                {[...Array(Math.ceil(total / limit))].map((_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setPage(i + 1)}
                                        className={`w-10 h-10 rounded-xl font-bold text-sm transition-all ${page === i + 1 ? 'bg-[#2563EB] text-white shadow-lg shadow-blue-500/30' : 'text-gray-500 hover:bg-white border border-transparent hover:border-gray-200'
                                            }`}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                            </div>
                            <button
                                onClick={() => setPage(prev => Math.min(prev + 1, Math.ceil(total / limit)))}
                                disabled={page === Math.ceil(total / limit)}
                                className="p-2.5 rounded-xl border border-gray-200 text-gray-500 hover:bg-white transition-all disabled:opacity-50"
                            >
                                <ChevronRight size={18} strokeWidth={2.5} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Action Modals */}
            {
                (modalType === "approve" || modalType === "reject" || modalType === "fake") && modalContent && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                        <div className="bg-white rounded-[24px] p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200 relative">
                            <button
                                onClick={closeModal}
                                className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <X size={20} />
                            </button>

                            <div className={`w-20 h-20 ${modalContent.bg} rounded-full flex items-center justify-center mb-6 mx-auto`}>
                                {modalContent.icon}
                            </div>

                            <div className="text-center mb-8">
                                <h3 className="text-2xl font-black text-gray-900 mb-2 tracking-tight">{modalContent.title}</h3>
                                <p className="text-gray-500 font-bold leading-relaxed">
                                    {modalContent.text}
                                </p>
                            </div>

                            <div className="flex items-center gap-3">
                                <button
                                    onClick={closeModal}
                                    disabled={actionLoading}
                                    className="flex-1 py-4 border border-gray-200 rounded-2xl font-bold text-gray-700 hover:bg-gray-50 transition-all bg-white shadow-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmAction}
                                    disabled={actionLoading}
                                    className={`flex-1 py-4 text-white rounded-2xl font-black transition-all shadow-lg flex items-center justify-center gap-2 ${modalContent.btnBg}`}
                                >
                                    {actionLoading ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} strokeWidth={2.5} />}
                                    {modalContent.btnText}
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* View Details Modal */}
            {
                modalType === "view" && selectedItem && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                        <div className="bg-white rounded-[32px] p-0 max-w-2xl w-full shadow-2xl animate-in zoom-in-95 duration-200 relative max-h-[90vh] overflow-hidden flex flex-col">

                            {/* Modal Header/Image */}
                            <div className="relative h-64 w-full flex-shrink-0">
                                <img src={getImageUrl(selectedItem.imageUrl)} alt={selectedItem.title} className="w-full h-full object-cover" />
                                <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/80 to-transparent"></div>
                                <button
                                    onClick={closeModal}
                                    className="absolute top-6 right-6 p-2 bg-black/20 backdrop-blur-md rounded-xl text-white hover:bg-black/40 transition-all"
                                >
                                    <X size={20} />
                                </button>
                                <div className="absolute bottom-6 left-8 right-8">
                                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border mb-3 inline-block ${(selectedItem.status === 'pending') ? 'bg-amber-500 text-white border-amber-400' : 'bg-success text-white border-green-400'
                                        }`}>
                                        {selectedItem.status}
                                    </span>
                                    <h4 className="text-2xl font-black text-white leading-tight line-clamp-2 uppercase">
                                        {typeof selectedItem.title === 'string' ? selectedItem.title : (selectedItem.title?.en || "Untitled Article")}
                                    </h4>
                                </div>
                            </div>

                            {/* Modal Content */}
                            <div className="flex-1 overflow-y-auto p-8 space-y-8">
                                <div className="flex items-center justify-between py-4 border-b border-gray-100">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-[#2563EB] rounded-2xl flex items-center justify-center text-white text-sm font-black shadow-lg shadow-blue-500/20">
                                            {(selectedItem.author?.fullName || selectedItem.user?.name || "U").substring(0, 2).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-black text-gray-900">{selectedItem.author?.fullName || selectedItem.user?.name || "Anonymous User"}</p>
                                            <p className="text-xs font-bold text-gray-400">Submission Date: {new Date(selectedItem.createdAt).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">AI Detection</p>
                                        <div className="flex items-center gap-2">
                                            <div className={`w-2.5 h-2.5 rounded-full ${(selectedItem.aiDetection === "Real" || selectedItem.aiScore > 0.8) ? "bg-success" : "bg-danger"}`}></div>
                                            <span className="font-black text-gray-900 text-sm uppercase">
                                                {selectedItem.aiDetection || (selectedItem.aiScore > 0.8 ? "Real" : "Review Needed")}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="prose prose-sm max-w-none">
                                    <h4 className="text-gray-400 font-black uppercase tracking-widest text-[10px] mb-4">Article Content</h4>
                                    <p className="text-gray-600 font-bold leading-relaxed text-[15px] whitespace-pre-line">
                                        {typeof selectedItem.description === 'string' ? selectedItem.description : (selectedItem.description?.en || "No description available.")}
                                    </p>
                                </div>

                                {selectedItem.source_url && (
                                    <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Original Source</p>
                                        <a href={selectedItem.source_url} target="_blank" className="text-blue-600 font-bold text-sm underline break-all">{selectedItem.source_url}</a>
                                    </div>
                                )}
                            </div>

                            {/* Modal Footer */}
                            {selectedItem.status === 'pending' && (
                                <div className="p-8 bg-gray-50/50 border-t border-gray-100 flex gap-4 flex-shrink-0">
                                    <button
                                        onClick={() => setModalType("reject")}
                                        className="flex-1 bg-white border border-gray-200 text-danger py-4 rounded-2xl font-black hover:bg-red-50 transition-all shadow-sm flex items-center justify-center gap-2"
                                    >
                                        <XCircle size={18} strokeWidth={2.5} />
                                        Reject
                                    </button>
                                    <button
                                        onClick={() => setModalType("approve")}
                                        className="flex-1 bg-success text-white py-4 rounded-2xl font-black hover:bg-green-700 transition-all shadow-lg shadow-green-500/20 flex items-center justify-center gap-2"
                                    >
                                        <CheckCircle2 size={18} strokeWidth={2.5} />
                                        Approve & Publish
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )
            }

        </div >
    );
}
