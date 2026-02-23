"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Eye, EyeOff, CheckCircle } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

function ResetPasswordContent() {
    const router = useRouter();
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const [error, setError] = useState("");
    const searchParams = useSearchParams();
    const email = searchParams.get("email");
    const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'https://newsapp-backend-mly8.onrender.com').replace(/\/$/, '');

    const handleReset = async (e: React.FormEvent) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        setIsLoading(true);
        setError("");

        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/reset-password`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email, newPassword: password }),
            });

            const data = await response.json();

            if (data.success) {
                setIsSuccess(true);
                setTimeout(() => {
                    router.push("/login");
                }, 3000);
            } else {
                setError(data.message || "Failed to reset password. Please try again.");
            }
        } catch (err) {
            console.error("Reset password error:", err);
            setError("An error occurred. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4 animate-in fade-in duration-500">
                <div className="w-full max-w-md text-center">
                    <div className="inline-flex items-center justify-center w-24 h-24 bg-green-500 rounded-full shadow-2xl shadow-green-500/30 mb-8 animate-bounce">
                        <CheckCircle size={48} className="text-white" strokeWidth={3} />
                    </div>
                    <h2 className="text-3xl font-black text-gray-800 tracking-tight">Success!</h2>
                    <p className="text-gray-500 font-medium mt-4 text-lg">
                        Your password has been reset successfully. <br />
                        Redirecting to login...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md">

                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-purple-500 rounded-3xl shadow-2xl shadow-purple-500/30 mb-6">
                        <Lock size={40} className="text-white" strokeWidth={2.5} />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-800">Set New Password</h1>
                    <p className="text-gray-500 font-medium mt-2">
                        Create a strong password for your account
                    </p>
                </div>

                <div className="bg-white rounded-[32px] p-10 shadow-2xl border border-gray-100">

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-sm font-bold animate-in slide-in-from-top-2">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleReset} className="space-y-6">

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-800">New Password</label>
                            <div className="relative">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                                    <Lock size={20} />
                                </div>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter new password"
                                    className="w-full bg-gray-50/50 border border-gray-100 rounded-[20px] py-4 pl-12 pr-12 text-[15px] font-medium text-gray-600 outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all placeholder:text-gray-400"
                                    required
                                    minLength={8}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-800">Confirm Password</label>
                            <div className="relative">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                                    <Lock size={20} />
                                </div>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Confirm new password"
                                    className="w-full bg-gray-50/50 border border-gray-100 rounded-[20px] py-4 pl-12 pr-12 text-[15px] font-medium text-gray-600 outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all placeholder:text-gray-400"
                                    required
                                    minLength={8}
                                />
                            </div>
                        </div>

                        <div className="pt-2">
                            <ul className="space-y-2 text-xs font-medium text-gray-400 ml-1">
                                <li className="flex items-center gap-2">
                                    <div className={`w-1.5 h-1.5 rounded-full ${password.length >= 8 ? "bg-green-500" : "bg-gray-300"}`} />
                                    At least 8 characters
                                </li>
                                <li className="flex items-center gap-2">
                                    <div className={`w-1.5 h-1.5 rounded-full ${/[A-Z]/.test(password) ? "bg-green-500" : "bg-gray-300"}`} />
                                    One uppercase letter
                                </li>
                                <li className="flex items-center gap-2">
                                    <div className={`w-1.5 h-1.5 rounded-full ${/[0-9]/.test(password) ? "bg-green-500" : "bg-gray-300"}`} />
                                    One number
                                </li>
                            </ul>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-[#2563EB] text-white py-4 rounded-[20px] shadow-lg shadow-blue-500/30 hover:bg-blue-700 transition-all font-bold text-[15px] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isLoading ? "Resetting..." : "Reset Password"}
                        </button>

                    </form>

                </div>
            </div>
        </div>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense>
            <ResetPasswordContent />
        </Suspense>
    );
}
