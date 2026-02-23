"use client";

import React, { useState, useEffect, use } from "react";
import {
    ArrowLeft,
    Upload,
    ChevronDown,
    Save,
    Eye,
    Trash2,
    Loader2,
    X
} from "lucide-react";
import { useRouter } from "next/navigation";
import { getSingleNewsApi, updateNewsApi, fetchCategoriesApi, getImageUrl } from "@/services/api";

export default function EditNewsPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const { id } = use(params);

    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [categories, setCategories] = useState<any[]>([]);

    // Form state
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("");
    const [language, setLanguage] = useState("en");
    const [status, setStatus] = useState("published");
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const [showPreview, setShowPreview] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [newsData, catData] = await Promise.all([
                    getSingleNewsApi(id),
                    fetchCategoriesApi()
                ]);

                const news = newsData.news;

                // Helper to unwrap localized objects or strings
                const unwrap = (val: any) => {
                    if (!val) return "";
                    if (typeof val === 'string') return val;
                    if (typeof val === 'object') {
                        return val.en || val.hi || val.Hindi || val.English || Object.values(val)[0] || "";
                    }
                    return String(val);
                };

                setTitle(unwrap(news.title));
                setDescription(unwrap(news.description));

                // Set category ID correctly
                const catId = typeof news.category === 'string' ? news.category : (news.category?._id || "");
                setCategory(catId);

                setLanguage(news.language || "en");
                setStatus(news.status || "published");
                setImagePreview(getImageUrl(news.imageUrl || news.image || ""));

                setCategories(catData.categories || []);
            } catch (error) {
                console.error("Failed to fetch news data:", error);
                alert("Failed to load news article");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleUpdate = async () => {
        if (!title || !description || !category) {
            alert("Please fill in all required fields (Title, Description, Category)");
            return;
        }

        setUpdating(true);
        try {
            const formData = new FormData();
            formData.append("title", title);
            formData.append("description", description);
            formData.append("category", category);
            formData.append("language", language);
            formData.append("status", status);

            if (imageFile) {
                formData.append("image", imageFile);
                // Try also appending as 'file' if backend expects that
                formData.append("file", imageFile);
            }

            console.log("Updating news with ID:", id, "Category:", category);
            await updateNewsApi(id, formData);
            router.push("/news");
        } catch (error: any) {
            console.error("Failed to update news:", error);
            const errMsg = error.response?.data?.message || error.message || "Unknown error";
            const errDetail = error.response?.data?.error || "";
            alert(`Failed to update news article: ${errMsg} ${errDetail}`);
        } finally {
            setUpdating(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4 text-center">
                <Loader2 className="w-12 h-12 text-[#2563EB] animate-spin" />
                <div>
                    <p className="text-gray-900 font-bold text-lg">Fetching Article</p>
                    <p className="text-gray-500 text-sm">Please wait while we prepare the editor...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">

            {/* Header */}
            <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => router.back()}
                        className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-400 hover:text-gray-600"
                    >
                        <ArrowLeft size={20} strokeWidth={2.5} />
                    </button>
                    <div>
                        <h1 className="text-2xl font-black text-gray-900 tracking-tight">Edit Article</h1>
                        <p className="text-gray-500 font-bold text-xs mt-0.5 uppercase tracking-wider">News ID: {id.slice(-8)}</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setShowPreview(true)}
                        className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-600 font-bold hover:bg-gray-50 transition-all shadow-sm"
                    >
                        <Eye size={18} strokeWidth={2.5} />
                        Preview
                    </button>
                    <button
                        onClick={handleUpdate}
                        disabled={updating}
                        className="flex items-center gap-2 bg-[#2563EB] text-white px-6 py-2.5 rounded-xl shadow-lg shadow-blue-500/30 hover:bg-blue-700 transition-all font-bold disabled:opacity-70 disabled:cursor-not-allowed min-w-[150px] justify-center"
                    >
                        {updating ? (
                            <Loader2 className="animate-spin" size={18} />
                        ) : (
                            <Save size={18} strokeWidth={2.5} />
                        )}
                        {updating ? "Saving..." : "Save Changes"}
                    </button>
                </div>
            </div>

            {/* Main Grid - 2 Columns */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left Column - Article Details (2/3 width) */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-[24px] p-8 border border-border shadow-card space-y-8">
                        <h3 className="text-xl font-black text-gray-900 tracking-tight flex items-center gap-3">
                            <span className="w-2 h-8 bg-primary rounded-full"></span>
                            Article Content
                        </h3>

                        {/* News Title */}
                        <div className="space-y-3">
                            <label className="text-xs font-black text-gray-400 uppercase tracking-widest pl-1">News Title *</label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Enter a catchy title..."
                                className="w-full bg-gray-50/50 border border-gray-100 rounded-[20px] py-4 px-6 text-[15px] font-bold text-gray-800 outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all placeholder:text-gray-300"
                            />
                        </div>

                        {/* News Description */}
                        <div className="space-y-3">
                            <label className="text-xs font-black text-gray-400 uppercase tracking-widest pl-1">News Description *</label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={12}
                                placeholder="Write the full story here..."
                                className="w-full bg-gray-50/50 border border-gray-100 rounded-[24px] py-4 px-6 text-[15px] font-medium text-gray-700 outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all placeholder:text-gray-300 resize-none leading-relaxed"
                            />
                        </div>

                        {/* Image Upload */}
                        <div className="space-y-3">
                            <label className="text-xs font-black text-gray-400 uppercase tracking-widest pl-1">Featured Image</label>
                            <div className="relative group rounded-[32px] overflow-hidden border-2 border-dashed border-gray-100 h-[450px] bg-gray-50 transition-all hover:border-primary/20">
                                {imagePreview ? (
                                    <>
                                        <img
                                            src={imagePreview}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
                                        />
                                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-4 backdrop-blur-[2px]">
                                            <label className="bg-white text-gray-900 px-8 py-3 rounded-2xl font-black hover:bg-gray-100 transition-all flex items-center gap-2 cursor-pointer shadow-xl">
                                                <input
                                                    type="file"
                                                    className="hidden"
                                                    accept="image/*"
                                                    onChange={handleImageChange}
                                                />
                                                <Upload size={20} strokeWidth={2.5} />
                                                Update Photo
                                            </label>
                                            <button
                                                onClick={() => { setImageFile(null); setImagePreview(null); }}
                                                className="bg-red-500/20 text-red-100 p-3.5 rounded-2xl font-bold hover:bg-red-500 transition-all border border-red-400/30 backdrop-blur-md"
                                            >
                                                <X size={24} strokeWidth={2.5} />
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    <label className="flex flex-col items-center justify-center w-full h-full cursor-pointer hover:bg-blue-50/30 transition-colors">
                                        <input
                                            type="file"
                                            className="hidden"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                        />
                                        <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center text-primary shadow-xl mb-6 group-hover:scale-110 transition-transform">
                                            <Upload size={32} strokeWidth={2.5} />
                                        </div>
                                        <p className="text-gray-900 font-black text-lg">Choose an image</p>
                                        <p className="text-gray-400 font-bold text-sm mt-1">PNG, JPG or WebP (Max 5MB)</p>
                                    </label>
                                )}
                            </div>
                        </div>

                    </div>
                </div>

                {/* Right Column - Settings (1/3 width) */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white rounded-[24px] p-8 border border-border shadow-card space-y-8 sticky top-[100px]">
                        <h3 className="text-xl font-black text-gray-900 tracking-tight">Settings</h3>

                        {/* Category */}
                        <div className="space-y-3">
                            <label className="text-xs font-black text-gray-400 uppercase tracking-widest pl-1">Category *</label>
                            <div className="relative group">
                                <select
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    className="appearance-none w-full bg-white border border-gray-100 rounded-[20px] py-4 px-6 text-[15px] font-bold text-gray-800 outline-none hover:bg-gray-50 transition-all cursor-pointer shadow-sm focus:ring-4 focus:ring-primary/5 focus:border-primary"
                                >
                                    <option value="">Select category</option>
                                    {categories.map((cat) => (
                                        <option key={cat._id} value={cat._id}>
                                            {typeof cat.name === 'object' ? (cat.name.en || cat.name.hi || Object.values(cat.name)[0]) : cat.name}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown size={18} className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none group-hover:text-gray-900 transition-colors" />
                            </div>
                        </div>

                        {/* Language */}
                        <div className="space-y-3">
                            <label className="text-xs font-black text-gray-400 uppercase tracking-widest pl-1">Language *</label>
                            <div className="relative group">
                                <select
                                    value={language}
                                    onChange={(e) => setLanguage(e.target.value)}
                                    className="appearance-none w-full bg-white border border-gray-100 rounded-[20px] py-4 px-6 text-[15px] font-bold text-gray-800 outline-none hover:bg-gray-50 transition-all cursor-pointer shadow-sm focus:ring-4 focus:ring-primary/5 focus:border-primary"
                                >
                                    <option value="en">English (Global)</option>
                                    <option value="hi">Hindi (India)</option>
                                    <option value="es">Spanish</option>
                                    <option value="fr">French</option>
                                </select>
                                <ChevronDown size={18} className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none group-hover:text-gray-900 transition-colors" />
                            </div>
                        </div>

                        {/* Publish Status */}
                        <div className="space-y-4">
                            <label className="text-xs font-black text-gray-400 uppercase tracking-widest pl-1">Visibility</label>
                            <div className="grid grid-cols-1 gap-3">
                                <div
                                    onClick={() => setStatus("draft")}
                                    className={`flex items-center gap-4 p-5 rounded-[20px] border-2 transition-all cursor-pointer ${status === "draft"
                                        ? "border-primary bg-primary/5 shadow-md shadow-primary/5"
                                        : "border-gray-50 hover:border-gray-100 bg-white"
                                        }`}
                                >
                                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${status === "draft" ? "border-primary bg-primary" : "border-gray-200"}`}>
                                        {status === "draft" && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                                    </div>
                                    <div>
                                        <span className="font-black text-gray-900 block text-sm">Save as Draft</span>
                                        <span className="text-[11px] font-bold text-gray-400 uppercase tracking-tight italic">Hidden from users</span>
                                    </div>
                                </div>

                                <div
                                    onClick={() => setStatus("published")}
                                    className={`flex items-center gap-4 p-5 rounded-[20px] border-2 transition-all cursor-pointer ${status === "published"
                                        ? "border-primary bg-primary/5 shadow-md shadow-primary/5"
                                        : "border-gray-50 hover:border-gray-100 bg-white"
                                        }`}
                                >
                                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${status === "published" ? "border-primary bg-primary" : "border-gray-200"}`}>
                                        {status === "published" && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                                    </div>
                                    <div>
                                        <span className="font-black text-gray-900 block text-sm">Go Public</span>
                                        <span className="text-[11px] font-bold text-success uppercase tracking-tight italic">Visible to everyone</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>

            </div>

            {/* Preview Modal */}
            {showPreview && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
                    <div className="bg-white rounded-[40px] w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
                        {/* Modal Header */}
                        <div className="p-8 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
                            <div>
                                <h3 className="text-2xl font-black text-gray-900 tracking-tight">Post Preview</h3>
                                <p className="text-gray-400 font-bold text-sm tracking-tight">See how your article will look to visitors</p>
                            </div>
                            <button
                                onClick={() => setShowPreview(false)}
                                className="w-12 h-12 bg-gray-50 hover:bg-gray-100 rounded-2xl flex items-center justify-center text-gray-400 hover:text-gray-900 transition-all"
                            >
                                <X size={24} strokeWidth={2.5} />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="flex-1 overflow-y-auto p-12 bg-gray-50/50">
                            <div className="max-w-2xl mx-auto space-y-10">
                                {/* Category Tag */}
                                <div className="inline-block px-5 py-2 bg-primary/10 text-primary rounded-full text-xs font-black uppercase tracking-widest">
                                    {(() => {
                                        const cat = categories.find(c => c._id === category);
                                        const n = cat ? cat.name : "News";
                                        return typeof n === 'object' ? (n.en || n.hi || Object.values(n)[0]) : n;
                                    })()}
                                </div>

                                {/* Title */}
                                <h2 className="text-4xl font-black text-gray-900 leading-[1.1] tracking-tight italic">
                                    {title || "Untitled Article"}
                                </h2>

                                {/* Metadata Mockups */}
                                <div className="flex items-center gap-6 border-y border-gray-200/50 py-6">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-gray-200 rounded-full bg-gradient-to-tr from-gray-200 to-gray-300"></div>
                                        <div>
                                            <p className="text-xs font-black text-gray-900">Admin Editor</p>
                                            <p className="text-[10px] font-bold text-gray-400">Published Today</p>
                                        </div>
                                    </div>
                                    <div className="h-6 w-px bg-gray-200"></div>
                                    <div className="flex items-center gap-4 text-xs font-bold text-gray-400">
                                        <span>4 min read</span>
                                        <span>•</span>
                                        <span className="uppercase">{language}</span>
                                    </div>
                                </div>

                                {/* Image */}
                                {imagePreview && (
                                    <div className="rounded-[40px] overflow-hidden shadow-2xl shadow-gray-200 border-8 border-white">
                                        <img src={imagePreview} className="w-full h-auto object-cover max-h-[500px]" alt="Preview" />
                                    </div>
                                )}

                                {/* Content */}
                                <div className="prose prose-lg max-w-none text-gray-700 leading-relaxed font-medium">
                                    {description ? (
                                        description.split('\n').map((para, i) => (
                                            <p key={i} className="mb-6">{para}</p>
                                        ))
                                    ) : (
                                        <p className="text-gray-300 italic">No description content added yet...</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="p-8 border-t border-gray-100 flex items-center justify-end gap-4 bg-white">
                            <button
                                onClick={() => setShowPreview(false)}
                                className="px-8 py-3.5 bg-gray-50 text-gray-500 font-black rounded-2xl hover:bg-gray-100 transition-all text-sm"
                            >
                                Back to Editor
                            </button>
                            <button
                                onClick={() => { setShowPreview(false); handleUpdate(); }}
                                className="px-10 py-3.5 bg-primary text-white font-black rounded-2xl shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all text-sm"
                            >
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
