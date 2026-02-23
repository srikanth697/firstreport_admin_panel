"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Plus, Pencil, Trash2, Folders, X, AlertTriangle, Loader2, Search } from "lucide-react";
import { fetchCategoriesApi, addCategoryApi, updateCategoryApi, deleteCategoryApi } from "@/services/api";

export default function CategoriesPage() {
    const [categories, setCategories] = useState<any[]>([]);
    const [stats, setStats] = useState({
        totalCategories: 0,
        totalArticles: 0,
        avgPerCategory: 0
    });
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [search, setSearch] = useState("");

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [currentCategory, setCurrentCategory] = useState<any>({ name: "", slug: "", description: "" });
    const [deleteId, setDeleteId] = useState<string | null>(null);

    const fetchCategories = useCallback(async () => {
        setLoading(true);
        try {
            const data = await fetchCategoriesApi({ search });
            setCategories(data.categories || []);
            // Use API stats if available, otherwise fallback to local calculation
            if (data.stats) {
                setStats(data.stats);
            } else {
                const totalArticles = data.categories?.reduce((sum: number, cat: any) => sum + (cat.newsCount || cat.articles || 0), 0) || 0;
                setStats({
                    totalCategories: data.categories?.length || 0,
                    totalArticles: totalArticles,
                    avgPerCategory: data.categories?.length > 0 ? Math.round(totalArticles / data.categories.length) : 0
                });
            }
        } catch (error) {
            console.error("Failed to fetch categories:", error);
        } finally {
            setLoading(false);
        }
    }, [search]);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchCategories();
        }, 300); // Debounce search
        return () => clearTimeout(timer);
    }, [search, fetchCategories]);

    const handleAdd = () => {
        setIsEditMode(false);
        setCurrentCategory({ name: "", slug: "", description: "" });
        setIsModalOpen(true);
    };

    const handleEdit = (category: any) => {
        setIsEditMode(true);
        setCurrentCategory({
            _id: category._id,
            name: category.name,
            slug: category.slug,
            description: category.description || ""
        });
        setIsModalOpen(true);
    };

    const handleDeleteClick = (category: any) => {
        // Recommendation 1: Prevent Delete If Articles Exist
        const articleCount = category.newsCount || category.articles || 0;
        if (articleCount > 0) {
            alert(`Cannot delete "${category.name}" because it contains ${articleCount} articles. Move or delete the articles first.`);
            return;
        }
        setDeleteId(category._id);
    };

    const confirmDelete = async () => {
        if (!deleteId) return;
        setActionLoading(true);
        try {
            await deleteCategoryApi(deleteId);
            setDeleteId(null);
            fetchCategories();
        } catch (error) {
            console.error("Failed to delete category:", error);
            alert("Failed to delete category. It might be in use.");
        } finally {
            setActionLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Recommendation 2 & 3: Ensure slug is properly formatted
        const finalSlug = currentCategory.slug || currentCategory.name.toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]+/g, '');

        setActionLoading(true);
        try {
            if (isEditMode) {
                await updateCategoryApi(currentCategory._id, {
                    ...currentCategory,
                    slug: finalSlug
                });
            } else {
                await addCategoryApi({
                    ...currentCategory,
                    slug: finalSlug
                });
            }
            setIsModalOpen(false);
            fetchCategories();
        } catch (error: any) {
            console.error("Failed to save category:", error);
            const message = error.response?.data?.message || "Failed to save category. Connection issue or slug already exists.";
            alert(message);
        } finally {
            setActionLoading(false);
        }
    };

    const colors = [
        "bg-blue-50 text-blue-600",
        "bg-orange-50 text-orange-600",
        "bg-green-50 text-green-600",
        "bg-purple-50 text-purple-600",
        "bg-pink-50 text-pink-600",
        "bg-red-50 text-red-600",
    ];

    return (
        <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700 relative text-gray-800">

            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2">
                <div>
                    <h1 className="text-2xl font-black text-gray-900 tracking-tight">Categories Management</h1>
                    <p className="text-gray-500 font-bold tracking-tight mt-1 text-sm">Organize and manage your news taxonomy</p>
                </div>
                <button
                    onClick={handleAdd}
                    className="flex items-center justify-center gap-2 bg-[#2563EB] text-white px-8 py-4 rounded-[20px] shadow-lg shadow-blue-500/30 hover:bg-blue-700 hover:scale-[1.02] active:scale-95 transition-all font-black"
                >
                    <Plus size={20} strokeWidth={3} />
                    Add Category
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="bg-white rounded-[28px] p-8 border border-border/50 shadow-card flex items-center justify-between group hover:shadow-xl transition-all duration-300">
                    <div className="space-y-1">
                        <p className="text-gray-400 text-xs font-black uppercase tracking-widest">Total Categories</p>
                        <h2 className="text-4xl font-black text-gray-900 tracking-tighter">{stats.totalCategories}</h2>
                    </div>
                    <div className="w-16 h-16 bg-[#2563EB] rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-500/30 group-hover:rotate-12 transition-transform">
                        <Folders size={28} strokeWidth={2.5} />
                    </div>
                </div>

                <div className="bg-white rounded-[28px] p-8 border border-border/50 shadow-card flex items-center justify-between group hover:shadow-xl transition-all duration-300">
                    <div className="space-y-1">
                        <p className="text-gray-400 text-xs font-black uppercase tracking-widest">Articles Indexed</p>
                        <h2 className="text-4xl font-black text-success tracking-tighter">{stats.totalArticles}</h2>
                    </div>
                    <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center text-success group-hover:rotate-12 transition-transform">
                        <Folders size={28} strokeWidth={2.5} />
                    </div>
                </div>

                <div className="bg-white rounded-[28px] p-8 border border-border/50 shadow-card flex items-center justify-between group hover:shadow-xl transition-all duration-300">
                    <div className="space-y-1">
                        <p className="text-gray-400 text-xs font-black uppercase tracking-widest">Avg Efficiency</p>
                        <h2 className="text-4xl font-black text-purple-600 tracking-tighter">{stats.avgPerCategory}</h2>
                    </div>
                    <div className="w-16 h-16 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-600 group-hover:rotate-12 transition-transform">
                        <Folders size={28} strokeWidth={2.5} />
                    </div>
                </div>
            </div>

            {/* Search Bar */}
            <div className="bg-white rounded-[24px] p-5 border border-border/50 shadow-card">
                <div className="relative group">
                    <Search size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" />
                    <input
                        type="text"
                        placeholder="Search categories by name, slug or description..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-gray-50/50 border border-gray-100 rounded-[20px] py-4 pl-14 pr-6 text-[15px] font-bold outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all placeholder:text-gray-400"
                    />
                </div>
            </div>

            {/* Categories Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {loading && categories.length === 0 ? (
                    <div className="col-span-full flex flex-col items-center justify-center py-20 gap-4">
                        <Loader2 className="w-12 h-12 text-primary animate-spin" />
                        <p className="text-gray-500 font-black uppercase tracking-widest text-sm">Synchronizing Taxonomy...</p>
                    </div>
                ) : categories.length === 0 ? (
                    <div className="col-span-full bg-white rounded-[32px] p-16 border-2 border-dashed border-gray-100 text-center space-y-6">
                        <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center text-gray-200 mx-auto">
                            <Folders size={48} />
                        </div>
                        <div className="space-y-2">
                            <p className="text-2xl font-black text-gray-900">No categories found</p>
                            <p className="text-gray-500 font-bold max-w-sm mx-auto">Either search results are empty or you haven't created any categories yet.</p>
                        </div>
                        <button
                            onClick={handleAdd}
                            className="bg-[#2563EB] text-white px-10 py-4 rounded-[18px] font-black hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20 active:scale-95"
                        >
                            Create First Category
                        </button>
                    </div>
                ) : (
                    categories.map((category, index) => (
                        <div
                            key={category._id}
                            className="bg-white rounded-[32px] p-8 border border-gray-100 shadow-card hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 group"
                        >
                            {/* Category Header */}
                            <div className="flex items-start gap-5 mb-6">
                                <div className={`w-16 h-16 ${colors[index % colors.length]} rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-500`}>
                                    <Folders size={28} strokeWidth={2.5} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-2xl font-black text-gray-900 group-hover:text-primary transition-colors truncate tracking-tight">
                                        {category.name}
                                    </h3>
                                    <div className="flex items-center gap-1 text-xs font-black text-gray-400 mt-1 uppercase tracking-widest">
                                        <span>/</span>
                                        <span className="truncate">{category.slug}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Description */}
                            <p className="text-[15px] font-bold text-gray-500 mb-8 h-12 line-clamp-2 leading-relaxed">
                                {category.description || "No description provided for this category."}
                            </p>

                            {/* Footer */}
                            <div className="flex items-center justify-between pt-6 border-t border-gray-100">
                                <div>
                                    <p className="text-3xl font-black text-gray-900 tracking-tighter">{category.newsCount || category.articles || 0}</p>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-0.5">Total Articles</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => handleEdit(category)}
                                        className="w-12 h-12 flex items-center justify-center bg-gray-50 hover:bg-blue-50 text-[#2563EB] rounded-2xl transition-all hover:scale-110 active:scale-90"
                                        title="Edit Taxonomy"
                                    >
                                        <Pencil size={20} strokeWidth={2.5} />
                                    </button>
                                    <button
                                        onClick={() => handleDeleteClick(category)}
                                        className="w-12 h-12 flex items-center justify-center bg-gray-50 hover:bg-red-50 text-[#DC2626] rounded-2xl transition-all hover:scale-110 active:scale-90"
                                        title="Delete Taxonomy"
                                    >
                                        <Trash2 size={20} strokeWidth={2.5} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Add/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
                    <div className="bg-white rounded-[32px] p-10 max-w-xl w-full shadow-2xl animate-in zoom-in-95 duration-300 relative">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h2 className="text-2xl font-black text-gray-900 tracking-tight">
                                    {isEditMode ? "Edit Taxonomy" : "Add New Taxonomy"}
                                </h2>
                                <p className="text-gray-500 font-bold text-sm mt-1">Configure your content category details</p>
                            </div>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="p-3 hover:bg-gray-100 rounded-2xl transition-all text-gray-400 hover:text-gray-900 active:scale-90"
                            >
                                <X size={24} strokeWidth={3} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[13px] font-black text-gray-900 uppercase tracking-widest ml-1">Category Name</label>
                                <input
                                    type="text"
                                    value={currentCategory?.name || ""}
                                    onChange={(e) => {
                                        const name = e.target.value;
                                        const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');
                                        setCurrentCategory({ ...currentCategory, name, slug: isEditMode ? currentCategory.slug : slug });
                                    }}
                                    placeholder="e.g. World Politics"
                                    className="w-full bg-gray-50 border border-gray-100 rounded-[20px] py-4 px-6 outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all font-bold text-gray-900 placeholder:text-gray-300"
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[13px] font-black text-gray-900 uppercase tracking-widest ml-1">URL Slug</label>
                                <div className="relative group/slug">
                                    <span className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300 font-black">/</span>
                                    <input
                                        type="text"
                                        value={currentCategory?.slug || ""}
                                        onChange={(e) => setCurrentCategory({ ...currentCategory, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                                        placeholder="world-politics"
                                        className="w-full bg-gray-50 border border-gray-100 rounded-[20px] py-4 pl-10 pr-6 outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all font-bold text-gray-900 placeholder:text-gray-300"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[13px] font-black text-gray-900 uppercase tracking-widest ml-1">Meta Description</label>
                                <textarea
                                    value={currentCategory?.description || ""}
                                    onChange={(e) => setCurrentCategory({ ...currentCategory, description: e.target.value })}
                                    placeholder="Briefly describe what content belongs here..."
                                    rows={4}
                                    className="w-full bg-gray-50 border border-gray-100 rounded-[20px] py-4 px-6 outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all font-bold resize-none text-gray-900 placeholder:text-gray-300 leading-relaxed"
                                />
                            </div>

                            <div className="pt-4">
                                <button
                                    type="submit"
                                    disabled={actionLoading}
                                    className="w-full bg-[#2563EB] text-white py-5 rounded-[22px] font-black hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/30 flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-50"
                                >
                                    {actionLoading ? <Loader2 className="animate-spin" size={24} /> : (isEditMode ? <Pencil size={20} /> : <Plus size={20} strokeWidth={3} />)}
                                    {isEditMode ? "Update Category" : "Establish Category"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteId && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
                    <div className="bg-white rounded-[32px] p-10 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-300 relative text-center">
                        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center text-red-500 mb-6 mx-auto">
                            <AlertTriangle size={40} strokeWidth={2.5} />
                        </div>

                        <div className="space-y-2 mb-10">
                            <h3 className="text-2xl font-black text-gray-900 tracking-tight">Permanently Delete?</h3>
                            <p className="text-gray-500 font-bold leading-relaxed">
                                You are about to remove this taxonomy permanently. This action cannot be undone.
                            </p>
                        </div>

                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => setDeleteId(null)}
                                disabled={actionLoading}
                                className="flex-1 py-4 border-2 border-gray-100 rounded-[20px] font-black text-gray-600 hover:bg-gray-50 transition-all bg-white"
                            >
                                Abort
                            </button>
                            <button
                                onClick={confirmDelete}
                                disabled={actionLoading}
                                className="flex-1 py-4 bg-[#DC2626] text-white rounded-[20px] font-black hover:bg-red-700 transition-all shadow-lg shadow-red-500/20 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
                            >
                                {actionLoading ? <Loader2 className="animate-spin" size={20} /> : <Trash2 size={20} />}
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
