"use client";

import React, { useState, useEffect } from "react";
import {
    ArrowLeft,
    Upload,
    ChevronDown,
    Save,
    Eye,
    Loader2,
    X
} from "lucide-react";
import { useRouter } from "next/navigation";
import { addNewsApi, fetchCategoriesApi, getImageUrl } from "@/services/api";

export default function AddNewsPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState<any[]>([]);

    // Form state
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("");
    const [language, setLanguage] = useState("en");
    const [status, setStatus] = useState("draft");
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const [showPreview, setShowPreview] = useState(false);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const data = await fetchCategoriesApi();
                setCategories(data.categories || []);
            } catch (error) {
                console.error("Failed to fetch categories:", error);
            }
        };
        fetchCategories();
    }, []);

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

    const handleSubmit = async () => {
        if (!title || !description || !category) {
            alert("Please fill in all required fields (Title, Description, Category)");
            return;
        }

        if (!imageFile) {
            alert("Please upload an image");
            return;
        }

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append("title", title);
            formData.append("description", description);
            formData.append("category", category);
            formData.append("language", language);
            formData.append("status", status);
            formData.append("image", imageFile);
            formData.append("file", imageFile); // Secondary field name just in case

            await addNewsApi(formData);
            router.push("/news");
        } catch (error: any) {
            console.error("Failed to add news:", error);
            const errMsg = error.response?.data?.message || error.message || "Unknown error";
            alert(`Failed to add news article: ${errMsg}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">

            {/* Back Button & Header */}
            <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => router.back()}
                        className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-400"
                    >
                        <ArrowLeft size={20} strokeWidth={2.5} />
                    </button>
                    <div>
                        <h1 className="text-2xl font-black text-gray-900 tracking-tight">Create Article</h1>
                        <p className="text-gray-500 font-bold text-xs uppercase tracking-wider">Add a new story to the feed</p>
                    </div>
                </div>
            </div>

            {/* Main Grid - 2 Columns */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left Column - Article Details (2/3 width) */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-[24px] p-8 border border-border shadow-card space-y-8">
                        <h3 className="text-xl font-black text-gray-900 tracking-tight flex items-center gap-3">
                            <span className="w-2 h-8 bg-primary rounded-full"></span>
                            Article Details
                        </h3>

                        {/* News Title */}
                        <div className="space-y-3">
                            <label className="text-xs font-black text-gray-400 uppercase tracking-widest pl-1">News Title *</label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Enter article title"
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
                                placeholder="Enter article description"
                                className="w-full bg-gray-50/50 border border-gray-100 rounded-[24px] py-4 px-6 text-[15px] font-medium text-gray-700 outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all placeholder:text-gray-300 resize-none leading-relaxed"
                            />
                        </div>

                        {/* Image Upload */}
                        <div className="space-y-3">
                            <label className="text-xs font-black text-gray-400 uppercase tracking-widest pl-1">Image Upload *</label>
                            <div className="relative group rounded-[32px] overflow-hidden border-2 border-dashed border-gray-100 h-[450px] bg-gray-50 transition-all hover:border-primary/20">
                                {imagePreview ? (
                                    <div className="relative w-full h-full rounded-[24px] overflow-hidden group">
                                        <img src={imagePreview} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" />
                                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center backdrop-blur-[2px]">
                                            <button
                                                onClick={() => { setImageFile(null); setImagePreview(null); }}
                                                className="bg-white/20 backdrop-blur-md p-4 rounded-3xl text-white hover:bg-white/40 transition-all border border-white/30"
                                            >
                                                <X size={32} strokeWidth={2.5} />
                                            </button>
                                        </div>
                                    </div>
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
                                        <p className="text-gray-900 font-black text-lg">Upload news image</p>
                                        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">1200x800px Recommended</p>
                                    </label>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column - Settings (1/3 width) */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white rounded-[24px] p-8 border border-border shadow-card space-y-8 sticky top-[100px]">
                        <h3 className="text-xl font-black text-gray-900 tracking-tight">Post Settings</h3>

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
                            <div className="space-y-3">
                                {/* Draft Option */}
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
                                        <span className="font-black text-gray-900 block text-sm">Draft Mode</span>
                                        <span className="text-[11px] font-bold text-gray-400 uppercase tracking-tight italic">Work in progress</span>
                                    </div>
                                </div>

                                {/* Published Option */}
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
                                        <span className="font-black text-gray-900 block text-sm">Publish Now</span>
                                        <span className="text-[11px] font-bold text-success uppercase tracking-tight italic">Live instantly</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="pt-4 space-y-3">
                            <button
                                onClick={handleSubmit}
                                disabled={loading}
                                className="w-full bg-[#2563EB] text-white py-4 rounded-[20px] shadow-lg shadow-blue-500/30 hover:bg-blue-700 transition-all font-black flex items-center justify-center gap-2 disabled:opacity-70"
                            >
                                {loading ? (
                                    <Loader2 className="animate-spin" size={20} />
                                ) : (
                                    <Save size={20} strokeWidth={2.5} />
                                )}
                                {status === "published" ? "Confirm & Publish" : "Save as Draft"}
                            </button>
                            <button
                                onClick={() => setShowPreview(true)}
                                className="w-full bg-white border border-gray-200 text-gray-600 py-4 rounded-[20px] hover:bg-gray-50 transition-all font-black flex items-center justify-center gap-2"
                            >
                                <Eye size={20} strokeWidth={2.5} />
                                Live Preview
                            </button>
                        </div>

                    </div>
                </div>

            </div>

            {/* Preview Modal (Same as Edit page for consistency) */}
            {showPreview && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
                    <div className="bg-white rounded-[40px] w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
                        {/* Modal Header */}
                        <div className="p-8 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
                            <div>
                                <h3 className="text-2xl font-black text-gray-900 tracking-tight">New Post Preview</h3>
                                <p className="text-gray-400 font-bold text-sm tracking-tight">Draft visibility preview</p>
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

                                <h2 className="text-4xl font-black text-gray-900 leading-[1.1] tracking-tight italic">
                                    {title || "Untitled Article"}
                                </h2>

                                <div className="flex items-center gap-6 border-y border-gray-200/50 py-6">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-gray-200 rounded-full bg-gradient-to-tr from-primary/20 to-primary/40"></div>
                                        <div>
                                            <p className="text-xs font-black text-gray-900">Admin Editor</p>
                                            <p className="text-[10px] font-bold text-gray-400">Published Today</p>
                                        </div>
                                    </div>
                                    <div className="h-6 w-px bg-gray-200"></div>
                                    <div className="flex items-center gap-4 text-xs font-bold text-gray-400">
                                        <span>Just now</span>
                                        <span>•</span>
                                        <span className="uppercase">{language}</span>
                                    </div>
                                </div>

                                {imagePreview && (
                                    <div className="rounded-[40px] overflow-hidden shadow-2xl shadow-gray-200 border-8 border-white">
                                        <img src={imagePreview} className="w-full h-auto object-cover max-h-[500px]" alt="Preview" />
                                    </div>
                                )}

                                <div className="prose prose-lg max-w-none text-gray-700 leading-relaxed font-medium">
                                    {description ? (
                                        description.split('\n').map((para, i) => (
                                            <p key={i} className="mb-6">{para}</p>
                                        ))
                                    ) : (
                                        <p className="text-gray-300 italic text-2xl">Start writing your story...</p>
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
                                onClick={() => { setShowPreview(false); handleSubmit(); }}
                                className="px-10 py-3.5 bg-primary text-white font-black rounded-2xl shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all text-sm"
                            >
                                Confirm & Publish
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
