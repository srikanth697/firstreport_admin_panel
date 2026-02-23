"use client";

import React, { useState, useEffect, use } from "react";
import {
    ArrowLeft,
    Edit2,
    Trash2,
    Calendar,
    Eye,
    Clock,
    Share2,
    User,
    Globe,
    BarChart2,
    Tag,
    AlertTriangle,
    X,
    Loader2
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSingleNewsApi, deleteNewsApi, incrementViewCountApi, getImageUrl } from "@/services/api";

export default function NewsDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const { id } = use(params);
    const [loading, setLoading] = useState(true);
    const [article, setArticle] = useState<any>(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    useEffect(() => {
        const fetchArticle = async () => {
            try {
                // Fetch article data
                const data = await getSingleNewsApi(id);
                setArticle(data.news);

                // Increment view count
                await incrementViewCountApi(id);
            } catch (error) {
                console.error("Failed to fetch article:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchArticle();
    }, [id]);

    const handleDelete = async () => {
        try {
            await deleteNewsApi(id);
            setShowDeleteModal(false);
            router.push("/news");
        } catch (error) {
            console.error("Failed to delete article:", error);
            alert("Failed to delete article");
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
                <p className="text-gray-500 font-bold">Loading article details...</p>
            </div>
        );
    }

    if (!article) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                <p className="text-gray-500 font-bold">Article not found</p>
                <Link href="/news" className="text-primary font-bold hover:underline">Back to News</Link>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700 relative">

            {/* Header Navigation */}
            <div className="flex items-center justify-between pt-2">
                <Link href="/news" className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors group">
                    <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                    <span className="font-medium">Back to News Management</span>
                </Link>

                <div className="flex items-center gap-3">
                    <Link href={`/news/edit/${article._id}`}>
                        <button className="flex items-center gap-2 bg-[#16A34A] text-white px-5 py-2.5 rounded-xl hover:bg-green-700 transition-all font-bold shadow-lg shadow-green-500/20">
                            <Edit2 size={18} />
                            Edit Article
                        </button>
                    </Link>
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
                            <img
                                src={getImageUrl(article.imageUrl || "")}
                                alt={typeof article.title === 'string' ? article.title : article.title?.en}
                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                            />
                        </div>

                        {/* Article Header */}
                        <div className="space-y-4 mb-8">
                            <div className="flex items-center gap-3">
                                <span className="bg-blue-50 text-[#2563EB] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
                                    {typeof article.category?.name === 'object' ? article.category.name.en : (article.category?.name || "Uncategorized")}
                                </span>
                                <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider capitalize ${article.status === 'published' ? 'bg-green-50 text-success' : 'bg-gray-100 text-gray-500'
                                    }`}>
                                    {article.status}
                                </span>
                            </div>

                            <h1 className="text-3xl font-black text-gray-900 leading-tight">
                                {typeof article.title === 'string' ? article.title : (article.title?.en || "Untitled Article")}
                            </h1>

                            <div className="flex items-center gap-6 text-sm font-medium text-gray-500 border-b border-gray-100 pb-6">
                                <div className="flex items-center gap-2">
                                    <User size={16} />
                                    <span>{article.author?.name || "Admin"}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Calendar size={16} />
                                    <span>{new Date(article.createdAt).toLocaleDateString()}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Eye size={16} />
                                    <span>{article.views || 0} views</span>
                                </div>
                            </div>
                        </div>

                        {/* Article Body */}
                        <div
                            className="prose prose-lg max-w-none text-gray-600 leading-relaxed font-medium whitespace-pre-wrap"
                        >
                            {typeof article.description === 'string' ? article.description : (article.description?.en || "No description available.")}
                        </div>
                    </div>
                </div>

                {/* Right Column: Info & Stats */}
                <div className="lg:col-span-1 space-y-6">

                    {/* Article Info Card */}
                    <div className="bg-white rounded-[24px] p-8 border border-gray-100 shadow-card space-y-6">
                        <h3 className="text-xl font-bold text-gray-800">Article Info</h3>

                        <div className="space-y-4">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Language</label>
                                <p className="text-gray-800 font-bold flex items-center gap-2 uppercase">
                                    <Globe size={16} className="text-gray-400" />
                                    {article.language}
                                </p>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Category</label>
                                <p className="text-gray-800 font-bold flex items-center gap-2">
                                    <Tag size={16} className="text-gray-400" />
                                    {typeof article.category?.name === 'object' ? article.category.name.en : (article.category?.name || "Uncategorized")}
                                </p>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Published Date</label>
                                <p className="text-gray-800 font-bold flex items-center gap-2">
                                    <Calendar size={16} className="text-gray-400" />
                                    {new Date(article.createdAt).toLocaleDateString()}
                                </p>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Views</label>
                                <p className="text-gray-800 font-bold flex items-center gap-2">
                                    <BarChart2 size={16} className="text-gray-400" />
                                    {article.views || 0}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Engagement Stats Card */}
                    <div className="bg-white rounded-[24px] p-8 border border-gray-100 shadow-card space-y-6">
                        <h3 className="text-xl font-bold text-gray-800">Engagement Stats</h3>

                        <div className="space-y-4">
                            <div className="bg-blue-50/50 rounded-2xl p-4 border border-blue-100">
                                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Impressions</p>
                                <p className="text-2xl font-black text-[#2563EB] mt-1">{article.views || 0}</p>
                            </div>

                            <div className="bg-green-50/50 rounded-2xl p-4 border border-green-100">
                                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Status</p>
                                <p className="text-2xl font-black text-success mt-1 capitalize">{article.status}</p>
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

                        <h3 className="text-2xl font-bold text-gray-900 mb-2">Delete News Article</h3>
                        <p className="text-gray-500 font-medium mb-8 leading-relaxed">
                            Are you sure you want to delete this article?<br />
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
