"use client";

import React, { useState, useEffect, useRef } from "react";
import {
    Save,
    User,
    Mail,
    Phone,
    MapPin,
    Calendar,
    Camera,
    Key,
    Shield,
    Activity,
    Loader2
} from "lucide-react";
import { getProfile, updateProfile, getImageUrl } from "@/services/api";

// Define interface for profile data based on real API response
interface UserStats {
    articlesPublished?: number;
    pendingReviews?: number;
    actionsTaken?: number;
}

interface UserProfile {
    _id: string;
    fullName: string;
    email: string;
    role: string;
    phone?: string;
    bio?: string;
    avatar?: string;
    location?: string;
    status?: string;
    joinedAt?: string;
    stats?: UserStats;
}

export default function ProfilePage() {
    const [activeTab, setActiveTab] = useState("overview");
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [profileData, setProfileData] = useState<UserProfile | null>(null);

    // Form states
    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        phone: "",
        bio: "",
        location: "",
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    useEffect(() => {
        fetchProfileData();
    }, []);

    const fetchProfileData = async () => {
        setIsLoading(true);
        try {
            const response = await getProfile();
            if (response.success && response.user) {
                const user = response.user;
                setProfileData(user);
                setFormData(prev => ({
                    ...prev,
                    fullName: user.fullName || "",
                    email: user.email || "",
                    phone: user.phone || "",
                    bio: user.bio || "",
                    location: user.location || "N/A"
                }));
            }
        } catch (error) {
            console.error("Error loading profile:", error);
            setMessage({ type: 'error', text: 'Failed to load profile data.' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            handleUpdate(file);
        }
    };

    const handleUpdate = async (imageFile?: File) => {
        // Validation for password change if attempted
        if (formData.newPassword) {
            if (!formData.currentPassword) {
                setMessage({ type: 'error', text: 'Current password is required to set a new password.' });
                return;
            }
            if (formData.newPassword !== formData.confirmPassword) {
                setMessage({ type: 'error', text: 'New passwords do not match.' });
                return;
            }
        }

        setIsSaving(true);
        setMessage(null);

        try {
            const data = new FormData();
            data.append("fullName", formData.fullName);
            data.append("phone", formData.phone);
            data.append("bio", formData.bio);
            data.append("email", formData.email);
            data.append("location", formData.location);

            if (imageFile) {
                data.append("image", imageFile);
            }

            if (formData.newPassword) {
                data.append("currentPassword", formData.currentPassword);
                data.append("newPassword", formData.newPassword);
            }

            const response = await updateProfile(data);

            if (response.success) {
                setMessage({ type: 'success', text: response.message || 'Profile updated successfully!' });

                // Clear password fields
                setFormData(prev => ({
                    ...prev,
                    currentPassword: "",
                    newPassword: "",
                    confirmPassword: ""
                }));

                // Refresh profile data to get updated avatar etc.
                fetchProfileData();
            } else {
                setMessage({ type: 'error', text: response.message || 'Failed to update profile.' });
            }
        } catch (error: any) {
            console.error(error);
            const errorMsg = error.response?.data?.message || 'An error occurred while updating.';
            setMessage({ type: 'error', text: errorMsg });
        } finally {
            setIsSaving(false);
            setTimeout(() => setMessage(null), 5000);
        }
    };

    const tabs = [
        { id: "overview", label: "Overview", icon: User },
        { id: "edit", label: "Edit Profile", icon: Save },
        { id: "security", label: "Security", icon: Shield },
        { id: "activity", label: "Activity", icon: Activity },
    ];

    if (isLoading) {
        return (
            <div className="flex h-[60vh] items-center justify-center flex-col gap-4">
                <Loader2 className="w-12 h-12 text-[#2563EB] animate-spin" />
                <p className="text-gray-500 font-bold animate-pulse">Synchronizing Profile...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">

            {/* Header Section */}
            <div className="pt-2 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-gray-900 tracking-tight">
                        My Profile
                    </h1>
                    <p className="text-gray-500 font-bold tracking-tight mt-1">
                        Manage your personal identity and platform security
                    </p>
                </div>
                {message && (
                    <div className={`px-6 py-3 rounded-2xl font-black text-sm shadow-xl animate-in slide-in-from-top-4 border ${message.type === 'success'
                            ? 'bg-green-50 text-green-700 border-green-100'
                            : 'bg-red-50 text-red-700 border-red-100'
                        }`}>
                        {message.text}
                    </div>
                )}
            </div>

            {/* Tabs Navigation */}
            <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-hide">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-8 py-4 rounded-[20px] font-black text-sm whitespace-nowrap transition-all duration-300 ${activeTab === tab.id
                            ? "bg-[#2563EB] text-white shadow-xl shadow-blue-500/30 -translate-y-1"
                            : "bg-white text-gray-500 hover:bg-gray-50 border border-gray-100"
                            }`}
                    >
                        <tab.icon size={18} strokeWidth={2.5} />
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left Column - Identity Card */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-[32px] p-8 border border-gray-100 shadow-card space-y-8 sticky top-24">

                        {/* Avatar Section */}
                        <div className="flex flex-col items-center text-center">
                            <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                                <div className="w-40 h-40 rounded-full overflow-hidden shadow-2xl group-hover:scale-[1.02] transition-transform duration-500 ring-4 ring-white">
                                    {profileData?.avatar ? (
                                        <img
                                            src={getImageUrl(profileData.avatar)}
                                            alt="Profile"
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-gradient-to-br from-[#2563EB] to-purple-600 flex items-center justify-center text-white">
                                            <User size={56} strokeWidth={2.5} />
                                        </div>
                                    )}
                                </div>
                                <div className="absolute bottom-2 right-2 w-12 h-12 bg-white rounded-full border-2 border-gray-100 flex items-center justify-center shadow-xl hover:bg-gray-50 transition-all group-hover:rotate-12">
                                    <Camera size={20} className="text-[#2563EB]" />
                                </div>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="hidden"
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                />
                            </div>

                            <h2 className="text-3xl font-black text-gray-900 mt-8 tracking-tight">{profileData?.fullName || "Admin User"}</h2>
                            <p className="text-sm font-black text-[#2563EB] mt-1 uppercase tracking-[2px]">{profileData?.role || "Administrator"}</p>
                            <div className="flex items-center gap-2 mt-4 bg-green-50 px-4 py-1.5 rounded-full border border-green-100">
                                <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span>
                                <span className="text-[10px] font-black text-green-600 uppercase tracking-widest">Active System Status</span>
                            </div>
                        </div>

                        {/* Contact Info List */}
                        <div className="space-y-4 pt-8 border-t border-gray-100">
                            {[
                                { icon: Mail, label: "Official Email", value: profileData?.email, color: "bg-blue-50 text-[#2563EB]" },
                                { icon: Phone, label: "Mobile Access", value: profileData?.phone || "N/A", color: "bg-purple-50 text-purple-600" },
                                { icon: MapPin, label: "Work Location", value: profileData?.location || "Global HQ", color: "bg-orange-50 text-orange-500" },
                                { icon: Calendar, label: "Member Since", value: profileData?.joinedAt ? new Date(profileData.joinedAt).toLocaleDateString() : "N/A", color: "bg-green-50 text-green-600" },
                            ].map((item, idx) => (
                                <div key={idx} className="flex items-center gap-5 text-sm group hover:translate-x-1 transition-transform">
                                    <div className={`w-12 h-12 ${item.color} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm`}>
                                        <item.icon size={20} strokeWidth={2.5} />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{item.label}</p>
                                        <p className="font-black text-gray-800 truncate">{item.value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                    </div>
                </div>

                {/* Right Column - Content Tabs */}
                <div className="lg:col-span-2">

                    {activeTab === "overview" && (
                        <div className="bg-white rounded-[32px] p-10 border border-gray-100 shadow-card animate-in fade-in zoom-in-95 duration-300 space-y-10">
                            <div>
                                <h3 className="text-2xl font-black text-gray-900 mb-2">Platform Contribution</h3>
                                <p className="text-gray-500 font-bold text-sm">Real-time statistics of your administrative impact</p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
                                <div className="bg-blue-50/50 rounded-[28px] p-8 text-center border border-blue-100 hover:shadow-lg transition-all group">
                                    <h4 className="text-4xl font-black text-[#2563EB] group-hover:scale-110 transition-transform">{profileData?.stats?.articlesPublished || 0}</h4>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-2">Articles Published</p>
                                </div>
                                <div className="bg-purple-50/50 rounded-[28px] p-8 text-center border border-purple-100 hover:shadow-lg transition-all group">
                                    <h4 className="text-4xl font-black text-purple-600 group-hover:scale-110 transition-transform">{profileData?.stats?.pendingReviews || 0}</h4>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-2">Pending Reviews</p>
                                </div>
                                <div className="bg-orange-50/50 rounded-[28px] p-8 text-center border border-orange-100 hover:shadow-lg transition-all group">
                                    <h4 className="text-4xl font-black text-orange-500 group-hover:scale-110 transition-transform">{profileData?.stats?.actionsTaken || 0}</h4>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-2">Actions Executed</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h4 className="text-[11px] font-black text-gray-400 uppercase tracking-[3px]">Professional Bio</h4>
                                <p className="text-gray-600 font-bold leading-relaxed text-lg italic bg-gray-50 p-8 rounded-[24px] border border-gray-100">
                                    {profileData?.bio || "Expertly managing the First Report news platform with a dedicated focus on editorial integrity and system performance."}
                                </p>
                            </div>
                        </div>
                    )}

                    {activeTab === "edit" && (
                        <div className="bg-white rounded-[32px] p-10 border border-gray-100 shadow-card animate-in fade-in zoom-in-95 duration-300">
                            <div className="mb-10">
                                <h3 className="text-2xl font-black text-gray-900 mb-2">Global Identity Settings</h3>
                                <p className="text-gray-500 font-bold text-sm">Update your public profile details across the platform</p>
                            </div>

                            <div className="space-y-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-3">
                                        <label className="text-[11px] font-black text-gray-900 uppercase tracking-widest ml-1">Full Legal Name</label>
                                        <input
                                            type="text"
                                            name="fullName"
                                            value={formData.fullName}
                                            onChange={handleInputChange}
                                            className="w-full bg-gray-50 border border-gray-100 rounded-[20px] px-6 py-4 outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all font-bold text-gray-800"
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[11px] font-black text-gray-900 uppercase tracking-widest ml-1">Contact Phone</label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleInputChange}
                                            className="w-full bg-gray-50 border border-gray-100 rounded-[20px] px-6 py-4 outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all font-bold text-gray-800"
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[11px] font-black text-gray-900 uppercase tracking-widest ml-1">Work Email</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            className="w-full bg-gray-50 border border-gray-100 rounded-[20px] px-6 py-4 outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all font-bold text-gray-800"
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[11px] font-black text-gray-900 uppercase tracking-widest ml-1">Location / HQ</label>
                                        <input
                                            type="text"
                                            name="location"
                                            value={formData.location}
                                            onChange={handleInputChange}
                                            className="w-full bg-gray-50 border border-gray-100 rounded-[20px] px-6 py-4 outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all font-bold text-gray-800"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[11px] font-black text-gray-900 uppercase tracking-widest ml-1">Professional Bio</label>
                                    <textarea
                                        rows={5}
                                        name="bio"
                                        value={formData.bio}
                                        onChange={handleInputChange}
                                        className="w-full bg-gray-50 border border-gray-100 rounded-[24px] px-6 py-4 outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all font-bold text-gray-800 resize-none leading-relaxed"
                                    />
                                </div>

                                <button
                                    onClick={() => handleUpdate()}
                                    disabled={isSaving}
                                    className="w-full bg-[#2563EB] text-white py-5 rounded-[22px] font-black hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/30 flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed group"
                                >
                                    {isSaving ? <Loader2 className="animate-spin" size={24} /> : <Save size={20} className="group-hover:rotate-12 transition-transform" />}
                                    {isSaving ? 'Encrypting & Saving...' : 'Synchronize Identity'}
                                </button>
                            </div>
                        </div>
                    )}

                    {activeTab === "security" && (
                        <div className="bg-white rounded-[32px] p-10 border border-gray-100 shadow-card animate-in fade-in zoom-in-95 duration-300">
                            <div className="flex items-center gap-5 mb-10">
                                <div className="w-16 h-16 bg-orange-50 rounded-[20px] flex items-center justify-center text-orange-500 shadow-sm">
                                    <Shield size={28} strokeWidth={2.5} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-2xl font-black text-gray-900 tracking-tight whitespace-nowrap">Credentials Vault</h3>
                                    <p className="text-gray-500 font-bold text-sm mt-0.5 truncate">Secure your access with end-to-end encryption</p>
                                </div>
                            </div>

                            <div className="space-y-8">
                                <div className="space-y-3">
                                    <label className="text-[11px] font-black text-gray-900 uppercase tracking-widest ml-1">Current Password Access Key</label>
                                    <div className="relative">
                                        <input
                                            type="password"
                                            name="currentPassword"
                                            value={formData.currentPassword}
                                            onChange={handleInputChange}
                                            placeholder="••••••••••••"
                                            className="w-full bg-gray-50 border border-gray-100 rounded-[20px] px-6 py-4 pl-14 outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all font-bold text-gray-800 placeholder:text-gray-300"
                                        />
                                        <Key size={20} className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-[#2563EB] transition-colors" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-3">
                                        <label className="text-[11px] font-black text-gray-900 uppercase tracking-widest ml-1">New Secure Password</label>
                                        <div className="relative">
                                            <input
                                                type="password"
                                                name="newPassword"
                                                value={formData.newPassword}
                                                onChange={handleInputChange}
                                                placeholder="Enter new key..."
                                                className="w-full bg-gray-50 border border-gray-100 rounded-[20px] px-6 py-4 pl-14 outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all font-bold text-gray-800 placeholder:text-gray-300"
                                            />
                                            <Shield size={20} className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300" />
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <label className="text-[11px] font-black text-gray-900 uppercase tracking-widest ml-1">Confirm New Secure Password</label>
                                        <div className="relative">
                                            <input
                                                type="password"
                                                name="confirmPassword"
                                                value={formData.confirmPassword}
                                                onChange={handleInputChange}
                                                placeholder="Confirm new key..."
                                                className="w-full bg-gray-50 border border-gray-100 rounded-[20px] px-6 py-4 pl-14 outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all font-bold text-gray-800 placeholder:text-gray-300"
                                            />
                                            <Shield size={20} className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300" />
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={() => handleUpdate()}
                                    disabled={isSaving}
                                    className="w-full bg-orange-500 text-white py-5 rounded-[22px] font-black hover:bg-orange-600 transition-all shadow-xl shadow-orange-500/30 flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed group"
                                >
                                    {isSaving ? <Loader2 className="animate-spin" size={24} /> : <Shield size={20} className="group-hover:translate-y-[-2px] transition-transform" />}
                                    Update Security Protocol
                                </button>
                            </div>
                        </div>
                    )}

                    {activeTab === "activity" && (
                        <div className="bg-white rounded-[32px] p-10 border border-gray-100 shadow-card animate-in fade-in zoom-in-95 duration-300">
                            <div className="flex items-center gap-5 mb-10">
                                <div className="w-16 h-16 bg-purple-50 rounded-[20px] flex items-center justify-center text-purple-600 shadow-sm">
                                    <Activity size={28} strokeWidth={2.5} />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-black text-gray-900 tracking-tight">Access Log History</h3>
                                    <p className="text-gray-500 font-bold text-sm mt-0.5">Automated monitoring of account interaction</p>
                                </div>
                            </div>
                            <div className="space-y-4">
                                {[
                                    { action: "Security Protocol Updated", date: "Just now", device: "Admin Portal • Current Session", icon: Shield, color: "bg-orange-50 text-orange-500" },
                                    { action: "Identity Sync Executed", date: "2 hours ago", device: "Windows Chrome 124.0.0", icon: Save, color: "bg-blue-50 text-[#2563EB]" },
                                    { action: "Successfull Authentication", date: "Today, 10:45 AM", device: "Desktop Access • IP: 192.168.1.1", icon: Shield, color: "bg-green-50 text-green-600" },
                                    { action: "System Diagnostic Run", date: "Yesterday, 4:30 PM", device: "Automated Maintenance", icon: Activity, color: "bg-purple-50 text-purple-600" },
                                ].map((item, index) => (
                                    <div key={index} className="flex items-center justify-between p-6 bg-gray-50/50 rounded-[22px] border border-gray-100 hover:border-gray-300 hover:bg-white transition-all cursor-default group">
                                        <div className="flex items-center gap-5">
                                            <div className={`w-12 h-12 ${item.color} rounded-[18px] flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm`}>
                                                <item.icon size={20} strokeWidth={2.5} />
                                            </div>
                                            <div>
                                                <p className="font-black text-gray-800 text-[15px]">{item.action}</p>
                                                <p className="text-[11px] font-black text-gray-400 mt-0.5 uppercase tracking-widest">{item.device}</p>
                                            </div>
                                        </div>
                                        <span className="text-[10px] font-black text-gray-400 bg-white px-4 py-2 rounded-full border border-gray-200 group-hover:border-primary group-hover:text-primary transition-colors">{item.date}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}
