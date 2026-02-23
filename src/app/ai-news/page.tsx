"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    Sparkles,
    Eye,
    CheckCircle2,
    XCircle,
    Info,
    AlertTriangle,
    X,
    AlertCircle
} from "lucide-react";

export default function AINewsPage() {
    const router = useRouter();
    const [aiNews, setAiNews] = useState([
        {
            id: 1,
            title: "Breakthrough in Renewable Energy Storage Technology",
            source: "TechCrunch",
            result: "Real",
            confidence: 95,
            date: "2026-02-08",
            resColor: "bg-green-50 text-success",
            barColor: "bg-success"
        },
        {
            id: 2,
            title: "Global Markets Show Strong Recovery",
            source: "Bloomberg",
            result: "Real",
            confidence: 88,
            date: "2026-02-08",
            resColor: "bg-green-50 text-success",
            barColor: "bg-amber-500"
        },
        {
            id: 3,
            title: "Celebrity Scandal Rocks Entertainment Industry",
            source: "Unknown",
            result: "Fake",
            confidence: 92,
            date: "2026-02-07",
            resColor: "bg-red-50 text-danger",
            barColor: "bg-success"
        },
        {
            id: 4,
            title: "Revolutionary Medical Treatment Approved",
            source: "Medical Journal",
            result: "Pending",
            confidence: 0,
            date: "2026-02-07",
            resColor: "bg-gray-100 text-gray-500",
            barColor: "bg-gray-200"
        }
    ]);

    const [modalType, setModalType] = useState<"approve" | "reject" | null>(null);
    const [selectedNews, setSelectedNews] = useState<any>(null);

    const openModal = (type: "approve" | "reject", news: any) => {
        setModalType(type);
        setSelectedNews(news);
    };

    const confirmAction = () => {
        if (!selectedNews || !modalType) return;

        const newResult = modalType === "approve" ? "Real" : "Fake";
        const newColor = modalType === "approve" ? "bg-green-50 text-success" : "bg-red-50 text-danger";

        setAiNews(aiNews.map(item => {
            if (item.id === selectedNews.id) {
                return {
                    ...item,
                    result: newResult,
                    resColor: newColor
                };
            }
            return item;
        }));

        setModalType(null);
        setSelectedNews(null);
    };

    const sortedAiNews = [...aiNews].sort((a, b) => {
        if (a.result === 'Real' && b.result !== 'Real') return -1;
        if (a.result !== 'Real' && b.result === 'Real') return 1;
        return 0;
    });

    const stats = {
        pending: aiNews.filter(n => n.result === "Pending").length,
        real: aiNews.filter(n => n.result === "Real").length,
        fake: aiNews.filter(n => n.result === "Fake").length,
        avgConfidence: Math.round(aiNews.reduce((acc, curr) => acc + curr.confidence, 0) / aiNews.length)
    };

    // Helper to get modal content
    const getModalContent = () => {
        if (modalType === "approve") {
            return {
                title: "Approve AI News",
                text: "Are you sure you want to approve this AI-generated news?",
                icon: <AlertCircle size={32} strokeWidth={2.5} />,
                bg: "bg-blue-50 text-blue-600",
                btnBg: "bg-[#2563EB] hover:bg-blue-700",
                btnText: "Approve"
            };
        }
        if (modalType === "reject") {
            return {
                title: "Reject AI News",
                text: "Are you sure you want to reject this AI-generated news?",
                icon: <AlertTriangle size={32} strokeWidth={2.5} />,
                bg: "bg-red-50 text-red-600",
                btnBg: "bg-[#DC2626] hover:bg-red-700",
                btnText: "Reject"
            };
        }
        return null;
    };

    const modalContent = getModalContent();

    return (
        <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700 relative">

            {/* Header Section */}
            <div className="flex items-center justify-between pt-2">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-800 tracking-tight">
                        AI News Management
                    </h1>
                    <p className="text-gray-500 font-medium tracking-tight mt-1">
                        Review and publish AI-generated and detected news
                    </p>
                </div>
                <button className="flex items-center gap-2 bg-gradient-to-r from-[#2563EB] to-[#9333EA] text-white px-6 py-3 rounded-2xl shadow-lg shadow-blue-500/20 hover:opacity-90 transition-all font-bold group">
                    <Sparkles size={18} strokeWidth={2.5} className="group-hover:rotate-12 transition-transform" />
                    Generate News
                </button>
            </div>

            {/* Stat Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

                {/* Pending Card */}
                <div className="bg-white rounded-[24px] p-6 border border-border/50 shadow-card flex items-center justify-between group hover:shadow-lg transition-all">
                    <div>
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Pending Review</p>
                        <h2 className="text-3xl font-black text-amber-500 mt-1">{stats.pending}</h2>
                    </div>
                    <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-500">
                        <Sparkles size={22} strokeWidth={2.5} />
                    </div>
                </div>

                {/* Real News Card */}
                <div className="bg-white rounded-[24px] p-6 border border-border/50 shadow-card flex items-center justify-between group hover:shadow-lg transition-all">
                    <div>
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Real News</p>
                        <h2 className="text-3xl font-black text-success mt-1">{stats.real}</h2>
                    </div>
                    <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center text-success">
                        <CheckCircle2 size={22} strokeWidth={2.5} />
                    </div>
                </div>

                {/* Fake News Card */}
                <div className="bg-white rounded-[24px] p-6 border border-border/50 shadow-card flex items-center justify-between group hover:shadow-lg transition-all">
                    <div>
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Fake News</p>
                        <h2 className="text-3xl font-black text-danger mt-1">{stats.fake}</h2>
                    </div>
                    <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center text-danger">
                        <XCircle size={22} strokeWidth={2.5} />
                    </div>
                </div>

                {/* Avg Confidence Card */}
                <div className="bg-white rounded-[24px] p-6 border border-border/50 shadow-card flex items-center justify-between group hover:shadow-lg transition-all">
                    <div>
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Avg Confidence</p>
                        <h2 className="text-3xl font-black text-[#2563EB] mt-1">{stats.avgConfidence}%</h2>
                    </div>
                    <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-[#2563EB]">
                        <Sparkles size={22} strokeWidth={2.5} />
                    </div>
                </div>

            </div>

            {/* AI News Table */}
            <div className="bg-white rounded-[24px] border border-border/50 shadow-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[1000px]">
                        <thead>
                            <tr className="bg-gray-50/30 border-b border-gray-100 font-bold text-gray-800">
                                <th className="px-8 py-6 text-sm">News Title</th>
                                <th className="px-8 py-6 text-sm">Source</th>
                                <th className="px-8 py-6 text-sm text-center">AI Result</th>
                                <th className="px-8 py-6 text-sm">Confidence</th>
                                <th className="px-8 py-6 text-sm">Date</th>
                                <th className="px-8 py-6 text-sm text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {sortedAiNews.map((news) => {
                                const isReal = news.result === 'Real';
                                return (
                                    <tr
                                        key={news.id}
                                        className="hover:bg-gray-50/50 transition-all group"
                                    >
                                        <td className="px-8 py-6">
                                            <p className="font-bold text-gray-900 text-[15px] leading-tight max-w-[300px] group-hover:text-primary transition-all">
                                                {news.title}
                                            </p>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className="text-sm font-bold text-gray-500">{news.source}</span>
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                            <span className={`px-5 py-1.5 rounded-xl text-[11px] font-bold uppercase tracking-wider ${news.resColor}`}>
                                                {news.result}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4 min-w-[140px]">
                                                {news.confidence > 0 ? (
                                                    <>
                                                        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                                                            <div
                                                                className={`h-full ${news.barColor} transition-all duration-1000 ease-out`}
                                                                style={{ width: `${news.confidence}%` }}
                                                            />
                                                        </div>
                                                        <span className="text-sm font-bold text-gray-800">{news.confidence}%</span>
                                                    </>
                                                ) : (
                                                    <span className="text-sm font-bold text-gray-300 italic">Analyzing...</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-sm font-bold text-gray-500">
                                            {news.date}
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center justify-end gap-3">
                                                <button
                                                    onClick={() => router.push(`/ai-news/${news.id}`)}
                                                    className="p-2 bg-gray-50 hover:bg-gray-100 text-[#2563EB] rounded-lg transition-all hover:scale-105"
                                                    title="View Details"
                                                >
                                                    <Eye size={20} />
                                                </button>
                                                <button
                                                    onClick={() => openModal('approve', news)}
                                                    className="p-2 bg-gray-50 hover:bg-green-50 text-[#16A34A] rounded-lg transition-all hover:scale-105"
                                                    title="Approve"
                                                >
                                                    <CheckCircle2 size={18} />
                                                </button>
                                                <button
                                                    onClick={() => openModal('reject', news)}
                                                    className="p-2 bg-gray-50 hover:bg-red-50 text-[#DC2626] rounded-lg transition-all hover:scale-105"
                                                    title="Reject"
                                                >
                                                    <XCircle size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Info Box */}
            <div className="bg-gradient-to-br from-blue-50/50 to-purple-50/50 rounded-[24px] p-8 border border-blue-100/50 flex gap-6 items-start">
                <div className="w-12 h-12 bg-gradient-to-br from-[#2563EB] to-[#9333EA] rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-500/20 shrink-0">
                    <Sparkles size={24} />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-gray-800 mb-2">How AI News Detection Works</h3>
                    <p className="text-sm text-gray-500 leading-relaxed max-w-[800px] font-medium">
                        Our AI system analyzes multiple trusted news sources, verifies facts against databases, and generates comprehensive news articles. Each article includes a confidence score based on source reliability and content verification. Articles with high confidence scores (90%+) are more likely to be accurate and well-sourced.
                    </p>
                </div>
            </div>

            {/* Modals */}
            {modalType && modalContent && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-[24px] p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200 relative">
                        <button
                            onClick={() => setModalType(null)}
                            className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition-colors"
                        >
                            <X size={20} />
                        </button>

                        <div className={`w-16 h-16 ${modalContent.bg} rounded-full flex items-center justify-center mb-6 mx-auto`}>
                            {modalContent.icon}
                        </div>

                        <div className="text-center mb-8">
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">{modalContent.title}</h3>
                            <p className="text-gray-500 font-medium leading-relaxed">
                                {modalContent.text}
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setModalType(null)}
                                className="flex-1 py-3.5 border border-gray-200 rounded-xl font-bold text-gray-700 hover:bg-gray-50 transition-all bg-white"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmAction}
                                className={`flex-1 py-3.5 text-white rounded-xl font-bold transition-all shadow-lg ${modalContent.btnBg}`}
                            >
                                {modalContent.btnText}
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
