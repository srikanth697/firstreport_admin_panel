"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
    Bell,
    Send,
    CheckCircle2,
    Clock,
    Search,
    AlertCircle,
    Info,
    Trash2,
    Image as ImageIcon,
    X,
    Loader2,
    Plus,
    Filter,
    ChevronDown,
    Eye,
    ArrowLeft,
    UploadCloud
} from "lucide-react";
import {
    fetchNotificationsApi,
    fetchNotificationStatsApi,
    markNotificationReadApi,
    sendNotificationApi,
    getImageUrl
} from "@/services/api";

export default function NotificationsPage() {
    // View state: 'list' or 'create'
    const [view, setView] = useState<'list' | 'create'>('list');

    // Data state
    const [notifications, setNotifications] = useState<any[]>([]);
    const [stats, setStats] = useState({ total: 0, unread: 0, read: 0 });
    const [loading, setLoading] = useState(true);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    // Create form state
    const [newNotif, setNewNotif] = useState({
        title: "",
        message: "",
        targetAudience: "All Users",
        type: "info"
    });
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [notifData, statsData] = await Promise.all([
                fetchNotificationsApi({ limit: 50 }),
                fetchNotificationStatsApi()
            ]);
            setNotifications(notifData.notifications || []);
            setStats(statsData.stats || { total: 0, unread: 0, read: 0 });
        } catch (error) {
            console.error("Failed to fetch notifications:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedImage(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewUrl(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSendNotif = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newNotif.title || !newNotif.message) return;

        setSubmitLoading(true);
        const formData = new FormData();
        formData.append("title", newNotif.title);
        formData.append("message", newNotif.message);
        formData.append("targetAudience", newNotif.targetAudience);
        formData.append("type", newNotif.type);
        if (selectedImage) {
            formData.append("image", selectedImage);
        }

        try {
            await sendNotificationApi(formData);
            setView('list');
            setNewNotif({ title: "", message: "", targetAudience: "All Users", type: "info" });
            setSelectedImage(null);
            setPreviewUrl(null);
            fetchData();
        } catch (error) {
            console.error("Failed to send notification:", error);
            alert("Failed to send notification.");
        } finally {
            setSubmitLoading(false);
        }
    };

    const handleMarkAsRead = async (id: string) => {
        try {
            await markNotificationReadApi(id);
            setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
            setStats(prev => ({ ...prev, unread: Math.max(0, prev.unread - 1), read: prev.read + 1 }));
        } catch (error) {
            console.error("Failed to mark read:", error);
        }
    };

    const filteredNotifications = notifications.filter(n =>
        n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.message.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const [selectedNotification, setSelectedNotification] = useState<any>(null);

    const openNotification = async (notif: any) => {
        setSelectedNotification(notif);
        if (!notif.isRead) {
            await handleMarkAsRead(notif._id);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-6 py-6 font-sans">
            {view === 'list' ? (
                <div className="space-y-8 animate-in fade-in duration-500">
                    {/* Header Area */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-[#1E293B]">Notifications</h1>
                            <p className="text-sm text-gray-500 mt-1 font-medium">Manage and send notifications to users</p>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                <input
                                    type="text"
                                    placeholder="Search..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="bg-gray-50/50 border border-gray-100 rounded-lg pl-10 pr-4 py-2 text-sm focus:border-blue-500 outline-none w-[240px] transition-all"
                                />
                            </div>
                            <button
                                onClick={() => setView('create')}
                                className="flex items-center gap-2 px-5 py-2.5 bg-[#2563EB] text-white rounded-lg text-sm font-bold shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all active:scale-95"
                            >
                                <Send size={16} />
                                Send Notification
                            </button>
                        </div>
                    </div>

                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[
                            { label: "Total Notifications", value: stats.total, icon: Bell, color: "text-[#2563EB]", bg: "bg-blue-600" },
                            { label: "Unread", value: stats.unread, icon: Clock, color: "text-amber-500", bg: "bg-amber-100" },
                            { label: "Read", value: stats.read, icon: CheckCircle2, color: "text-green-500", bg: "bg-green-100" }
                        ].map((s, idx) => (
                            <div key={idx} className="bg-white rounded-[20px] p-6 border border-gray-100 shadow-sm flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-bold text-gray-400 mb-2 uppercase tracking-tight">{s.label}</p>
                                    <h3 className="text-3xl font-black text-[#1E293B]">{s.value}</h3>
                                </div>
                                <div className={`w-12 h-12 ${idx === 0 ? s.bg : s.bg + '/50'} rounded-xl flex items-center justify-center ${idx === 0 ? 'text-white shadow-lg shadow-blue-500/30' : s.color}`}>
                                    <s.icon size={22} strokeWidth={2.5} />
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Recent Notifications List */}
                    <div className="bg-white rounded-[24px] border border-gray-100 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-gray-50 flex items-center justify-between">
                            <h2 className="font-bold text-[#1E293B]">Recent Notifications</h2>
                        </div>

                        <div className="p-6 space-y-4">
                            {loading ? (
                                <div className="py-20 flex flex-col items-center">
                                    <Loader2 className="animate-spin text-blue-600 mb-4" size={32} />
                                    <p className="text-sm font-bold text-gray-400">Loading history...</p>
                                </div>
                            ) : filteredNotifications.length === 0 ? (
                                <div className="py-20 text-center text-gray-400 font-bold">No notifications found</div>
                            ) : (
                                filteredNotifications.map((notif) => (
                                    <div
                                        key={notif._id}
                                        onClick={() => openNotification(notif)}
                                        className={`flex items-center justify-between p-5 rounded-xl border transition-all cursor-pointer ${!notif.isRead ? "bg-blue-50/30 border-blue-100" : "bg-white border-gray-50 hover:border-gray-100"
                                            }`}
                                    >
                                        <div className="flex items-center gap-4 flex-1">
                                            <div className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center ${notif.type === 'warning' ? 'bg-amber-50 text-amber-500' :
                                                notif.type === 'success' ? 'bg-green-50 text-green-500' : 'bg-blue-50 text-blue-500'
                                                }`}>
                                                {notif.type === 'warning' ? <AlertCircle size={18} /> :
                                                    notif.type === 'success' ? <CheckCircle2 size={18} /> : <Info size={18} />}
                                            </div>
                                            <div className="min-w-0 text-left">
                                                <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                                                    {notif.title}
                                                    {!notif.isRead && <span className="w-1.5 h-1.5 bg-blue-600 rounded-full"></span>}
                                                </h4>
                                                <p className="text-xs text-gray-500 font-medium mt-0.5 truncate">{notif.message}</p>
                                                <p className="text-[10px] text-gray-400 font-bold mt-1.5 uppercase tracking-tight flex items-center gap-1">
                                                    <Clock size={10} /> {new Date(notif.createdAt).toLocaleDateString()} {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4 ml-4">
                                            <span className={`px-2.5 py-0.5 rounded-md text-[9px] font-black uppercase tracking-widest ${notif.type === 'success' ? "bg-green-100 text-green-600" :
                                                notif.type === 'warning' ? "bg-amber-100 text-amber-600" : "bg-blue-100 text-blue-600"
                                                }`}>
                                                {notif.type}
                                            </span>
                                            {notif.isRead ? (
                                                <div className="flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-green-500">
                                                    <CheckCircle2 size={12} strokeWidth={3} />
                                                </div>
                                            ) : (
                                                <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="animate-in slide-in-from-right duration-500 space-y-8 pb-12">
                    {/* Header/Back Area */}
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setView('list')}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors group"
                        >
                            <ArrowLeft size={18} className="text-gray-500 group-hover:-translate-x-1 transition-transform" />
                        </button>
                        <h1 className="text-sm font-bold text-gray-500 uppercase tracking-widest">Send notifications to your users</h1>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                        <div className="lg:col-span-8 bg-white rounded-[24px] border border-gray-100 shadow-sm p-8 space-y-8">
                            <h2 className="text-xl font-bold text-[#1E293B]">Create Notification</h2>

                            <form onSubmit={handleSendNotif} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[11px] font-bold text-gray-600">Notification Title *</label>
                                    <input
                                        type="text"
                                        placeholder="Enter notification title"
                                        value={newNotif.title}
                                        onChange={(e) => setNewNotif({ ...newNotif, title: e.target.value })}
                                        className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm focus:border-blue-500 outline-none transition-all font-medium"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[11px] font-bold text-gray-600">Message *</label>
                                    <textarea
                                        placeholder="Enter notification message"
                                        value={newNotif.message}
                                        onChange={(e) => setNewNotif({ ...newNotif, message: e.target.value })}
                                        rows={5}
                                        className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm focus:border-blue-500 outline-none transition-all font-medium resize-none shadow-sm"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[11px] font-bold text-gray-600">Image (Optional)</label>
                                    <div
                                        className="border-2 border-dashed border-gray-200 rounded-2xl p-10 flex flex-col items-center justify-center gap-3 bg-gray-50/30 group hover:bg-white hover:border-blue-200 transition-all cursor-pointer relative"
                                        onClick={() => fileInputRef.current?.click()}
                                    >
                                        {previewUrl ? (
                                            <div className="relative w-full">
                                                <img src={previewUrl} className="w-full h-48 object-contain rounded-xl" alt="Preview" />
                                                <button
                                                    type="button"
                                                    onClick={(e) => { e.stopPropagation(); setPreviewUrl(null); setSelectedImage(null); }}
                                                    className="absolute top-2 right-2 p-1.5 bg-white border border-gray-100 rounded-full text-red-500 shadow-lg hover:bg-red-50 transition-colors"
                                                >
                                                    <X size={16} strokeWidth={3} />
                                                </button>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                                                    <UploadCloud className="text-gray-400 group-hover:text-blue-500 transition-colors" size={24} />
                                                </div>
                                                <div className="text-center">
                                                    <p className="text-xs font-bold text-gray-700">Click to upload notification image</p>
                                                    <p className="text-[10px] text-gray-400 font-bold mt-1 uppercase tracking-tight">PNG, JPG (MAX. 2MB)</p>
                                                </div>
                                                <button
                                                    type="button"
                                                    className="mt-2 px-6 py-2 bg-[#2563EB] text-white rounded-lg text-xs font-bold shadow-md shadow-blue-500/10 hover:bg-blue-700 transition-all"
                                                >
                                                    Choose File
                                                </button>
                                            </>
                                        )}
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            className="hidden"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[11px] font-bold text-gray-600">Target Audience *</label>
                                    <div className="relative">
                                        <select
                                            value={newNotif.targetAudience}
                                            onChange={(e) => setNewNotif({ ...newNotif, targetAudience: e.target.value })}
                                            className="w-full appearance-none bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-bold outline-none cursor-pointer focus:border-blue-500"
                                        >
                                            <option value="All Users">All Users</option>
                                            <option value="Free Users">Free Users</option>
                                            <option value="Premium Users">Premium Users</option>
                                        </select>
                                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
                                    </div>
                                </div>

                                <div className="flex items-center gap-4 pt-4">
                                    <button
                                        type="submit"
                                        disabled={submitLoading}
                                        className="flex-1 py-3.5 bg-[#2563EB] text-white rounded-xl font-bold text-sm shadow-xl shadow-blue-500/20 hover:bg-blue-700 active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-70 disabled:active:scale-100"
                                    >
                                        {submitLoading ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                                        Send Notification
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setView('list')}
                                        className="px-10 py-3.5 bg-white border border-gray-200 text-gray-600 rounded-xl font-bold text-sm hover:bg-gray-50 transition-all"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>

                        {/* Templates Area */}
                        <div className="lg:col-span-4 space-y-6">
                            <div className="bg-white rounded-[24px] border border-gray-100 shadow-sm p-6 overflow-hidden">
                                <h3 className="text-sm font-black text-[#1E293B] mb-6 flex items-center gap-2">
                                    Quick Templates
                                </h3>
                                <div className="space-y-3">
                                    {[
                                        { title: "New Content Announcement", desc: "Notify users about new articles", emoji: "📢" },
                                        { title: "Weekly Newsletter", desc: "Send weekly digest to subscribers", emoji: "📬" },
                                        { title: "System Update", desc: "Inform about platform updates", emoji: "⚙️" }
                                    ].map((temp, idx) => (
                                        <div
                                            key={idx}
                                            className="p-4 bg-gray-50/50 rounded-xl border border-transparent hover:border-blue-100 hover:bg-blue-50/20 transition-all cursor-pointer group text-left"
                                            onClick={() => setNewNotif({ ...newNotif, title: temp.title, message: temp.desc })}
                                        >
                                            <h4 className="text-xs font-bold text-gray-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight">{temp.title}</h4>
                                            <p className="text-[10px] text-gray-500 font-medium mt-1">{temp.desc}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Notification Detail Modal */}
            {selectedNotification && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-[32px] w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="p-8">
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-4">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${selectedNotification.type === 'warning' ? 'bg-amber-50 text-amber-500' :
                                        selectedNotification.type === 'success' ? 'bg-green-50 text-green-500' : 'bg-blue-50 text-blue-500'
                                        }`}>
                                        <Bell size={24} strokeWidth={2.5} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-black text-gray-900 leading-tight">{selectedNotification.title}</h3>
                                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">
                                            {selectedNotification.type} • {new Date(selectedNotification.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setSelectedNotification(null)}
                                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                                >
                                    <X size={20} className="text-gray-500" />
                                </button>
                            </div>

                            <div className="space-y-6">
                                <div className="bg-gray-50/50 rounded-2xl p-6 border border-gray-100/50">
                                    <p className="text-sm font-bold text-gray-700 leading-relaxed">
                                        {selectedNotification.message}
                                    </p>
                                </div>

                                {selectedNotification.image && (
                                    <div className="rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
                                        <img
                                            src={getImageUrl(selectedNotification.image)}
                                            alt="Notification"
                                            className="w-full h-auto max-h-[300px] object-cover"
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="p-6 bg-gray-50/50 border-t border-gray-100 flex gap-3">
                            <button
                                onClick={() => setSelectedNotification(null)}
                                className="flex-1 py-4 bg-[#2563EB] text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-blue-500/20 hover:bg-blue-700 transition-all"
                            >
                                Dismiss
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
