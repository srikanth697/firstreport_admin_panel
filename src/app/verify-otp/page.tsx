"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Clock, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

function VerifyOTPContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const email = searchParams.get("email");
    const [otp, setOtp] = useState(["", "", "", ""]);
    const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
    const [isLoading, setIsLoading] = useState(false);
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const handleChange = (index: number, value: string) => {
        if (value.length > 1) return;

        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        // Auto move to next input
        if (value && index < 3) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const [error, setError] = useState("");
    const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'https://newsapp-backend-mly8.onrender.com').replace(/\/$/, '');

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        const code = otp.join("");
        if (code.length !== 4) {
            setError("Please enter the complete 4-digit code.");
            setIsLoading(false);
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/verify-reset-code`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email, code }),
            });

            const data = await response.json();

            if (data.success) {
                // Pass the verified email to the next step
                // Ideally, we might also get a secure token to proceed, but per instructions we pass data
                router.push(`/reset-password?email=${encodeURIComponent(email || "")}&code=${code}`);
            } else {
                setError(data.message || "Invalid code. Please try again.");
            }
        } catch (err) {
            console.error("Verify code error:", err);
            setError("An error occurred. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, "0")}`;
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md">

                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-green-500 rounded-3xl shadow-2xl shadow-green-500/30 mb-6">
                        <ShieldCheck size={40} className="text-white" strokeWidth={2.5} />
                    </div>
                </div>

                <div className="bg-white rounded-[32px] p-10 shadow-2xl border border-gray-100">

                    <div className="mb-8 text-center">
                        <Link href="/forgot-password" className="inline-flex items-center gap-2 text-gray-400 hover:text-gray-600 font-bold text-sm mb-6 transition-colors absolute mt-[-20px] ml-[-140px]">
                            <ArrowLeft size={16} />
                            Back
                        </Link>
                        <h2 className="text-2xl font-bold text-gray-800">Verify Code</h2>
                        <p className="text-gray-500 font-medium mt-2 leading-relaxed">
                            We've sent a 4-digit code to <br />
                            <span className="text-gray-800 font-bold">{email || "your email"}</span>
                        </p>
                    </div>

                    <form onSubmit={handleVerify} className="space-y-8">

                        <div className="flex justify-center gap-4">
                            {otp.map((digit, index) => (
                                <input
                                    key={index}
                                    ref={(el) => { inputRefs.current[index] = el; }}
                                    type="text"
                                    value={digit}
                                    onChange={(e) => handleChange(index, e.target.value)}
                                    onKeyDown={(e) => handleKeyDown(index, e)}
                                    className="w-16 h-16 text-center text-2xl font-bold bg-gray-50 border border-gray-200 rounded-2xl focus:border-[#2563EB] focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                                    maxLength={1}
                                />
                            ))}
                        </div>

                        <div className="flex items-center justify-between text-sm">
                            <span className="font-bold text-gray-400 flex items-center gap-2">
                                <Clock size={16} />
                                Expires in {formatTime(timeLeft)}
                            </span>
                            <button type="button" className="font-bold text-[#2563EB] hover:underline">
                                Resend Code
                            </button>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading || otp.some(d => !d)}
                            className="w-full bg-[#2563EB] text-white py-4 rounded-[20px] shadow-lg shadow-blue-500/30 hover:bg-blue-700 transition-all font-bold text-[15px] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isLoading ? "Verifying..." : "Verify Code"}
                        </button>

                    </form>

                </div>
            </div>
        </div>
    );
}

export default function VerifyOTPPage() {
    return (
        <Suspense>
            <VerifyOTPContent />
        </Suspense>
    );
}
