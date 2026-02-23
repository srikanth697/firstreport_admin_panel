"use client";

import React from "react";
import { MessageCircle } from "lucide-react";

const defaultActivities = [
    { id: 1, user: "John Doe", action: "Published new article", detail: "Breaking: Major Tech Announcement", time: "5 min ago" },
    { id: 2, user: "Sarah Smith", action: "Submitted news for review", detail: "Politics Update", time: "15 min ago" },
    { id: 3, user: "New User", action: "Registered an account", detail: "", time: "1 hour ago" },
];

interface RecentActivityProps {
    activities?: any[];
}

export default function RecentActivity({ activities }: RecentActivityProps) {
    const list = activities || defaultActivities;

    return (
        <div className="bg-white rounded-[24px] p-8 border border-border/50 shadow-card">

            <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold text-gray-800 tracking-tight">Recent Activity</h3>
                <button className="text-sm font-bold text-primary hover:underline">View All</button>
            </div>

            <div className="space-y-8">
                {list.map((item, index) => (
                    <div key={index} className="flex items-center justify-between group cursor-pointer">
                        <div className="flex items-center gap-5">
                            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300">
                                <MessageCircle size={20} strokeWidth={2.5} />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-gray-500">
                                    <span className="text-gray-900 font-extrabold">{item.user}</span> {item.action}
                                </p>
                                <p className="text-xs font-semibold text-gray-400 mt-1">{item.detail}</p>
                            </div>
                        </div>
                        <span className="text-xs font-bold text-gray-400">{item.time}</span>
                    </div>
                ))}
            </div>

        </div>
    );
}
