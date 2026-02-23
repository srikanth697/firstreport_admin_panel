"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, ArrowLeft, FileText } from "lucide-react";
import Link from "next/link";

export default function ForgotPasswordPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'https://newsapp-backend-mly8.onrender.com').replace(/\/$/, '');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/forgot-password`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email }),
            });

            const data = await response.json();

            if (data.success) {
                // Navigate to OTP verification
                // Assuming the API sends the code via email, so we just redirect
                router.push("/verify-otp?email=" + encodeURIComponent(email));
            } else {
                setError(data.message || "Failed to send reset code. Please try again.");
            }
        } catch (err) {
            console.error("Forgot password error:", err);
            setError("An error occurred. Please try again later.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md">

                {/* Header */}
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-[#2563EB] rounded-3xl shadow-2xl shadow-blue-500/30 mb-6">
                        <FileText size={40} className="text-white" strokeWidth={2.5} />
                    </div>
                </div>

                {/* Card */}
                <div className="bg-white rounded-[32px] p-10 shadow-2xl border border-gray-100">

                    <div className="mb-8">
                        <Link href="/login" className="inline-flex items-center gap-2 text-gray-400 hover:text-gray-600 font-bold text-sm mb-6 transition-colors">
                            <ArrowLeft size={16} />
                            Back to Login
                        </Link>
                        <h2 className="text-2xl font-bold text-gray-800">Forgot Password?</h2>
                        <p className="text-gray-500 font-medium mt-2 leading-relaxed">
                            Don't worry! It happens. Please enter the email associated with your account.
                        </p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-sm font-bold animate-in slide-in-from-top-2">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-800">Email Address</label>
                            <div className="relative">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                                    <Mail size={20} />
                                </div>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter your email"
                                    className="w-full bg-gray-50/50 border border-gray-100 rounded-[20px] py-4 pl-12 pr-6 text-[15px] font-medium text-gray-600 outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all placeholder:text-gray-400"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-[#2563EB] text-white py-4 rounded-[20px] shadow-lg shadow-blue-500/30 hover:bg-blue-700 transition-all font-bold text-[15px] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Sending...
                                </>
                            ) : (
                                "Send Code"
                            )}
                        </button>
                    </form>

                </div>
            </div>
        </div>
    );
}
