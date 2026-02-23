"use client";

import React, { useState, useEffect } from "react";
import {
    Sun,
    Moon,
    Bell,
    Shield,
    ShieldCheck,
    ArrowRight,
    Save,
    Loader2
} from "lucide-react";
import {
    fetchSettingsApi,
    fetchSystemInfoApi,
    saveSettingsApi
} from "@/services/api";

export default function SettingsPage() {
    const [selectedTheme, setSelectedTheme] = useState("Light Mode");
    const [emailNotifications, setEmailNotifications] = useState(true);
    const [pushNotifications, setPushNotifications] = useState(true);
    const [twoFactor, setTwoFactor] = useState(false);
    const [privacyPolicy, setPrivacyPolicy] = useState("");
    const [termsAndConditions, setTermsAndConditions] = useState("");

    const [loading, setLoading] = useState(true);
    const [saveLoading, setSaveLoading] = useState(false);

    useEffect(() => {
        const loadSettings = async () => {
            setLoading(true);
            try {
                const [prefRes, systemRes] = await Promise.allSettled([
                    fetchSettingsApi(),
                    fetchSystemInfoApi()
                ]);

                // Handle Preferences (darkMode, 2FA, notifications)
                if (prefRes.status === 'fulfilled') {
                    const data = prefRes.value;
                    const pref = data.settings || data.preferences || data;

                    if (pref) {
                        setSelectedTheme(pref.darkMode === true ? "Dark Mode" : "Light Mode");
                        setTwoFactor(pref.twoFactorEnabled === true);

                        // Handle potential nested structure for notifications
                        const notifs = pref.notificationPreferences || pref;
                        setEmailNotifications(notifs.emailNotifications !== false);
                        setPushNotifications(notifs.pushNotifications === true);
                    }
                } else {
                    console.warn("Preferences endpoint failed:", prefRes.reason);
                }

                // Handle System Info (Privacy, Terms)
                if (systemRes.status === 'fulfilled') {
                    const data = systemRes.value;
                    const sys = data.settings || data;
                    setPrivacyPolicy(sys.privacyPolicy || "");
                    setTermsAndConditions(sys.termsAndConditions || "");
                } else {
                    console.warn("System info endpoint failed:", systemRes.reason);
                }

            } catch (error) {
                console.error("Critical error loading settings:", error);
            } finally {
                setLoading(false);
            }
        };

        loadSettings();
    }, []);

    const handleSaveAll = async () => {
        setSaveLoading(true);
        try {
            await saveSettingsApi({
                darkMode: selectedTheme === "Dark Mode",
                twoFactorEnabled: twoFactor,
                emailNotifications,
                pushNotifications,
                privacyPolicy,
                termsAndConditions
            });
            alert("Settings saved successfully!");
        } catch (error) {
            console.error("Failed to save settings:", error);
            alert("Failed to save settings. Please try again.");
        } finally {
            setSaveLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <Loader2 className="animate-spin text-blue-600 mb-4" size={40} />
                <p className="text-gray-500 font-bold">Loading your preferences...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">

            {/* Header Section */}
            <div className="pt-2">
                <p className="text-gray-500 font-medium tracking-tight">
                    Manage your application settings and preferences
                </p>
            </div>

            {/* Main Grid - 2 Columns */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                {/* Theme Settings */}
                <div className="bg-white rounded-[24px] p-8 border border-gray-100 shadow-card space-y-6">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-600">
                            <Sun size={24} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-800">Theme</h3>
                            <p className="text-sm text-gray-500 font-medium">Choose your preferred theme</p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {/* Light Mode */}
                        <div
                            onClick={() => setSelectedTheme("Light Mode")}
                            className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all cursor-pointer ${selectedTheme === "Light Mode"
                                ? "border-[#2563EB] bg-blue-50/30"
                                : "border-gray-100 hover:border-gray-200 bg-white"
                                }`}
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-yellow-50 rounded-xl flex items-center justify-center text-yellow-600">
                                    <Sun size={20} strokeWidth={2.5} />
                                </div>
                                <div>
                                    <p className="font-bold text-gray-800">Light Mode</p>
                                    <p className="text-xs text-gray-500 font-medium">Bright and clear interface</p>
                                </div>
                            </div>
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedTheme === "Light Mode"
                                ? "border-[#2563EB]"
                                : "border-gray-300"
                                }`}>
                                {selectedTheme === "Light Mode" && (
                                    <div className="w-3 h-3 bg-[#2563EB] rounded-full"></div>
                                )}
                            </div>
                        </div>

                        {/* Dark Mode */}
                        <div
                            onClick={() => setSelectedTheme("Dark Mode")}
                            className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all cursor-pointer ${selectedTheme === "Dark Mode"
                                ? "border-[#2563EB] bg-blue-50/30"
                                : "border-gray-100 hover:border-gray-200 bg-white"
                                }`}
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                                    <Moon size={20} strokeWidth={2.5} />
                                </div>
                                <div>
                                    <p className="font-bold text-gray-800">Dark Mode</p>
                                    <p className="text-xs text-gray-500 font-medium">Easy on the eyes</p>
                                </div>
                            </div>
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedTheme === "Dark Mode"
                                ? "border-[#2563EB]"
                                : "border-gray-300"
                                }`}>
                                {selectedTheme === "Dark Mode" && (
                                    <div className="w-3 h-3 bg-[#2563EB] rounded-full"></div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Notifications Settings */}
                <div className="bg-white rounded-[24px] p-8 border border-gray-100 shadow-card space-y-6">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center text-green-600">
                            <Bell size={24} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-800">Notifications</h3>
                            <p className="text-sm text-gray-500 font-medium">Manage notification preferences</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {/* Email Notifications */}
                        <div className="flex items-center justify-between p-4 bg-gray-50/50 rounded-2xl border border-gray-100">
                            <div>
                                <p className="font-bold text-gray-800">Email Notifications</p>
                                <p className="text-xs text-gray-500 font-medium mt-0.5">Receive updates via email</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={emailNotifications}
                                    onChange={() => setEmailNotifications(!emailNotifications)}
                                    className="sr-only peer"
                                />
                                <div className={`w-11 h-6 rounded-full transition-all ${emailNotifications ? 'bg-[#2563EB]' : 'bg-gray-300'
                                    }`}>
                                    <div className={`absolute top-0.5 left-0.5 bg-white w-5 h-5 rounded-full transition-transform ${emailNotifications ? 'translate-x-5' : 'translate-x-0'
                                        }`}></div>
                                </div>
                            </label>
                        </div>

                        {/* Push Notifications */}
                        <div className="flex items-center justify-between p-4 bg-gray-50/50 rounded-2xl border border-gray-100">
                            <div>
                                <p className="font-bold text-gray-800">Push Notifications</p>
                                <p className="text-xs text-gray-500 font-medium mt-0.5">Receive browser notifications</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={pushNotifications}
                                    onChange={() => setPushNotifications(!pushNotifications)}
                                    className="sr-only peer"
                                />
                                <div className={`w-11 h-6 rounded-full transition-all ${pushNotifications ? 'bg-[#2563EB]' : 'bg-gray-300'
                                    }`}>
                                    <div className={`absolute top-0.5 left-0.5 bg-white w-5 h-5 rounded-full transition-transform ${pushNotifications ? 'translate-x-5' : 'translate-x-0'
                                        }`}></div>
                                </div>
                            </label>
                        </div>
                    </div>
                </div>

                {/* Privacy & Security Settings */}
                <div className="bg-white rounded-[24px] p-8 border border-gray-100 shadow-card space-y-6">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-600">
                            <Shield size={24} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-800">Privacy & Security</h3>
                            <p className="text-sm text-gray-500 font-medium">Manage security settings</p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {/* Two-Factor Authentication */}
                        <div className="flex items-center justify-between p-4 bg-gray-50/50 rounded-2xl border border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-gray-400 border border-gray-100">
                                    <ShieldCheck size={18} strokeWidth={2.5} />
                                </div>
                                <div>
                                    <p className="font-bold text-gray-800">Two-Factor Authentication</p>
                                    <p className="text-xs text-gray-500 font-medium mt-0.5">Enable extra security</p>
                                </div>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={twoFactor}
                                    onChange={() => setTwoFactor(!twoFactor)}
                                    className="sr-only peer"
                                />
                                <div className={`w-11 h-6 rounded-full transition-all ${twoFactor ? 'bg-[#2563EB]' : 'bg-gray-300'
                                    }`}>
                                    <div className={`absolute top-0.5 left-0.5 bg-white w-5 h-5 rounded-full transition-transform ${twoFactor ? 'translate-x-5' : 'translate-x-0'
                                        }`}></div>
                                </div>
                            </label>
                        </div>
                    </div>
                </div>

            </div>

            {/* Privacy Policy Editor */}
            <div className="bg-white rounded-[24px] p-8 border border-gray-100 shadow-card space-y-6">
                <h3 className="text-xl font-bold text-gray-800">Privacy Policy Editor</h3>
                <textarea
                    rows={6}
                    value={privacyPolicy}
                    onChange={(e) => setPrivacyPolicy(e.target.value)}
                    placeholder="Enter your privacy policy..."
                    className="w-full bg-gray-50/50 border border-gray-100 rounded-[20px] py-4 px-6 text-sm font-medium text-gray-600 outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all placeholder:text-gray-400 resize-none"
                />
            </div>

            {/* Terms & Conditions Editor */}
            <div className="bg-white rounded-[24px] p-8 border border-gray-100 shadow-card space-y-6">
                <h3 className="text-xl font-bold text-gray-800">Terms & Conditions Editor</h3>
                <textarea
                    rows={6}
                    value={termsAndConditions}
                    onChange={(e) => setTermsAndConditions(e.target.value)}
                    placeholder="Enter your terms and conditions..."
                    className="w-full bg-gray-50/50 border border-gray-100 rounded-[20px] py-4 px-6 text-sm font-medium text-gray-600 outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all placeholder:text-gray-400 resize-none"
                />
            </div>

            {/* Save Changes Section */}
            <div className="bg-white rounded-[24px] p-8 border border-gray-100 shadow-card flex items-center justify-between">
                <div>
                    <h3 className="text-xl font-bold text-gray-800">Save Changes</h3>
                    <p className="text-sm text-gray-500 font-medium mt-1">Apply your settings changes</p>
                </div>
                <button
                    onClick={handleSaveAll}
                    disabled={saveLoading}
                    className="flex items-center gap-3 bg-[#2563EB] text-white px-8 py-4 rounded-[20px] shadow-lg shadow-blue-500/30 hover:bg-blue-700 transition-all font-bold disabled:opacity-70"
                >
                    {saveLoading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} strokeWidth={2.5} />}
                    Save All Settings
                </button>
            </div>

        </div>
    );
}
