import type { Metadata } from "next";

import PublicShell from "@/components/layout/PublicShell";




export const metadata: Metadata = {
    title: "LechShop - Mua Netflix, ChatGPT Plus, Canva Pro, Gemini Pro Giá Rẻ",
    description: "Chuyên cung cấp tài khoản Netflix, ChatGPT Plus, Canva Pro, Google Gemini, Microsoft 365 giá rẻ. Giao nhanh, hỗ trợ 24/7, bảo hành uy tín.",
};

export default function PublicLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <PublicShell>{children}</PublicShell>
    );
}
