import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/layouts/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: "#2563EB",
                sidebar: "#F9FAFB",
                background: "#F3F4F6",
                card: "#FFFFFF",
                border: "#E5E7EB",
                success: "#16A34A",
                danger: "#DC2626",
                warning: "#F59E0B",
            },
            borderRadius: {
                card: "20px",
            },
            boxShadow: {
                card: "0px 4px 20px rgba(0,0,0,0.05)",
            },
        },
    },
    plugins: [],
};
export default config;
