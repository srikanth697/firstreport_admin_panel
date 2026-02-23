"use client";

import React, { useState, use } from "react";
import {
    ArrowLeft,
    Edit2,
    Trash2,
    Calendar,
    Eye,
    Clock,
    User,
    Globe,
    BarChart2,
    Tag,
    AlertTriangle,
    X,
    Sparkles
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AINewsDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const { id } = use(params);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    // Mock Data - In a real app, fetch based on id
    const article = {
        id: id,
        title: "Breakthrough in Renewable Energy Storage Technology",
        author: "AI Generator",
        date: "2026-02-08",
        views: "1,245",
        readTime: "3 min read",
        source: "TechCrunch",
        category: "Technology",
        status: "Pending",
        confidence: "95%",
        image: "https://images.unsplash.com/photo-1509391366360-2e959784a276?q=80&w=2072&auto=format&fit=crop",
        content: `
            <p><strong>AI Summary:</strong> This article discusses the latest advancements in solid-state battery technology, promising significantly faster charging times and increased safety profiles compared to traditional lithium-ion batteries.</p>
            <br/>
            <p>Scientists have developed a new electrolyte material that enables batteries to operate at higher voltages and temperatures. This breakthrough could revolutionize the electric vehicle industry by addressing range anxiety and charging infrastructure limitations.</p>
            <br/>
            <p>Key findings from the research include:</p>
            <ul class="list-disc pl-5 space-y-2 mt-2 mb-4">
                <li>3x energy density improvement</li>
                <li>80% charge in less than 15 minutes</li>
                <li>Non-flammable components enhancing safety</li>
                <li>Recyclable materials reducing environmental impact</li>
            </ul>
            <p>Market analysts predict that this technology could reach commercial production within the next 2-3 years, potentially accelerating the global transition to clean energy.</p>
        `,
        engagement: {
            avgReadTime: "2m 10s",
            completionRate: "65%",
            shares: "45"
        }
    };

    const handleDelete = () => {
        // Implement delete logic here
        setShowDeleteModal(false);
        router.push("/ai-news");
    };

    return (
        <div className="space-y-6 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700 relative">

            {/* Header Navigation */}
            <div className="flex items-center justify-between pt-2">
                <Link href="/ai-news" className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors group">
                    <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                    <span className="font-medium">Back to AI News Management</span>
                </Link>

                <div className="flex items-center gap-3">
                    <button className="flex items-center gap-2 bg-[#16A34A] text-white px-5 py-2.5 rounded-xl hover:bg-green-700 transition-all font-bold shadow-lg shadow-green-500/20">
                        <Edit2 size={18} />
                        Edit Article
                    </button>
                    <button
                        onClick={() => setShowDeleteModal(true)}
                        className="flex items-center gap-2 bg-[#DC2626] text-white px-5 py-2.5 rounded-xl hover:bg-red-700 transition-all font-bold shadow-lg shadow-red-500/20"
                    >
                        <Trash2 size={18} />
                        Delete
                    </button>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left Column: Article Content */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-[24px] p-8 border border-gray-100 shadow-card">

                        {/* Article Image */}
                        <div className="w-full h-[400px] rounded-2xl overflow-hidden mb-8 shadow-sm">
                            <img src={article.image} alt={article.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" />
                        </div>

                        {/* Article Header */}
                        <div className="space-y-4 mb-8">
                            <div className="flex items-center gap-3">
                                <span className="bg-blue-50 text-[#2563EB] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
                                    {article.category}
                                </span>
                                <span className="bg-amber-50 text-amber-600 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                                    <Sparkles size={12} />
                                    AI Generated
                                </span>
                                <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${article.status === 'Published' ? 'bg-green-50 text-success' : 'bg-gray-100 text-gray-500'
                                    }`}>
                                    {article.status}
                                </span>
                            </div>

                            <h1 className="text-3xl font-black text-gray-900 leading-tight">
                                {article.title}
                            </h1>

                            <div className="flex items-center gap-6 text-sm font-medium text-gray-500 border-b border-gray-100 pb-6">
                                <div className="flex items-center gap-2">
                                    <User size={16} />
                                    <span>{article.author}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Calendar size={16} />
                                    <span>{article.date}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Eye size={16} />
                                    <span>{article.views} views</span>
                                </div>
                            </div>
                        </div>

                        {/* Article Body */}
                        <div
                            className="prose prose-lg max-w-none text-gray-600 leading-relaxed font-medium"
                            dangerouslySetInnerHTML={{ __html: article.content }}
                        />
                    </div>
                </div>

                {/* Right Column: Info & Stats */}
                <div className="lg:col-span-1 space-y-6">

                    {/* Article Info Card */}
                    <div className="bg-white rounded-[24px] p-8 border border-gray-100 shadow-card space-y-6">
                        <h3 className="text-xl font-bold text-gray-800">Article Info</h3>

                        <div className="space-y-4">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Source</label>
                                <p className="text-gray-800 font-bold flex items-center gap-2">
                                    <Globe size={16} className="text-gray-400" />
                                    {article.source}
                                </p>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Category</label>
                                <p className="text-gray-800 font-bold flex items-center gap-2">
                                    <Tag size={16} className="text-gray-400" />
                                    {article.category}
                                </p>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">AI Confidence</label>
                                <p className="text-green-600 font-bold flex items-center gap-2">
                                    <Sparkles size={16} className="text-green-600" />
                                    {article.confidence}
                                </p>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Published Date</label>
                                <p className="text-gray-800 font-bold flex items-center gap-2">
                                    <Calendar size={16} className="text-gray-400" />
                                    {article.date}
                                </p>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Read Time</label>
                                <p className="text-gray-800 font-bold flex items-center gap-2">
                                    <Clock size={16} className="text-gray-400" />
                                    {article.readTime}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Engagement Stats Card */}
                    <div className="bg-white rounded-[24px] p-8 border border-gray-100 shadow-card space-y-6">
                        <h3 className="text-xl font-bold text-gray-800">Engagement Stats</h3>

                        <div className="space-y-4">
                            <div className="bg-blue-50/50 rounded-2xl p-4 border border-blue-100">
                                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Avg. Read Time</p>
                                <p className="text-2xl font-black text-[#2563EB] mt-1">{article.engagement.avgReadTime}</p>
                            </div>

                            <div className="bg-green-50/50 rounded-2xl p-4 border border-green-100">
                                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Completion Rate</p>
                                <p className="text-2xl font-black text-success mt-1">{article.engagement.completionRate}</p>
                            </div>

                            <div className="bg-purple-50/50 rounded-2xl p-4 border border-purple-100">
                                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Shares</p>
                                <p className="text-2xl font-black text-purple-600 mt-1">{article.engagement.shares}</p>
                            </div>
                        </div>
                    </div>

                </div>

            </div>

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-[24px] p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600 mb-4">
                                <AlertTriangle size={24} strokeWidth={2.5} />
                            </div>
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                className="text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <h3 className="text-2xl font-bold text-gray-900 mb-2">Delete AI News Article</h3>
                        <p className="text-gray-500 font-medium mb-8 leading-relaxed">
                            Are you sure you want to delete this AI-generated article?<br />
                            This action cannot be undone.
                        </p>

                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                className="flex-1 py-3.5 border border-gray-200 rounded-xl font-bold text-gray-700 hover:bg-gray-50 transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDelete}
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
