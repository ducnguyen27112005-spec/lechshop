"use client";

import { useState } from "react";
import { useSiteConfig } from "@/hooks/use-site-config";
import { useZenin } from "./ui";

type AuthTab = "login" | "register" | "forgot";

export default function ZeninAuthModal() {
    const { authOpen, closeAuth, setAuthUser, language, showToast } = useZenin();
    const config = useSiteConfig();
    const isEn = language === "EN";

    const [tab, setTab] = useState<AuthTab>("login");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [fullName, setFullName] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    if (!authOpen) return null;

    const zaloUrl = config.social?.zalo || "/lien-he";

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!phone.trim() || !password) {
            setError(isEn ? "Please enter your phone/email and password." : "Vui lòng nhập đầy đủ số điện thoại/email và mật khẩu.");
            return;
        }
        setLoading(true);
        setError("");
        try {
            const res = await fetch("/api/affiliate/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone: phone.trim(), password }),
            });
            const data = await res.json();
            if (!res.ok) {
                setError(data.error || (isEn ? "Invalid credentials." : "Thông tin đăng nhập chưa đúng."));
            } else {
                setAuthUser(data.user);
                showToast(isEn ? `Welcome back, ${data.user.fullName}!` : `Chào mừng ${data.user.fullName} quay trở lại!`);
                closeAuth();
            }
        } catch {
            setError(isEn ? "Connection error. Please try again." : "Lỗi kết nối. Vui lòng thử lại.");
        } finally {
            setLoading(false);
        }
    };

    const handleQuickAuth = (provider: "Passkey" | "Google") => {
        showToast(
            isEn
                ? `${provider} sign-in is being activated. Please use your phone/password or contact Admin.`
                : `Đăng nhập nhanh qua ${provider} đang được kích hoạt. Vui lòng dùng SĐT/Mật khẩu hoặc liên hệ Admin.`
        );
    };

    return (
        <div
            className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-[fadeIn_0.2s_ease-out]"
            onClick={closeAuth}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-md rounded-3xl bg-[#05070A]/95 backdrop-blur-2xl border border-white/12 shadow-[0_24px_80px_rgba(0,0,0,0.85)] p-6 sm:p-7 text-white overflow-hidden"
            >
                {/* Subtle cyan ambient glow */}
                <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-72 h-40 rounded-full bg-cyan-400/15 blur-3xl" />

                {/* Close button */}
                <button
                    type="button"
                    onClick={closeAuth}
                    aria-label={isEn ? "Close" : "Đóng"}
                    className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/12 flex items-center justify-center text-slate-300 hover:text-white transition cursor-pointer"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
                    </svg>
                </button>

                {/* Header */}
                <div className="relative text-center mb-6">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-white/12 font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-300 mb-3">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-300" />
                        LECHSHOP ACCOUNT
                    </span>
                    <h2 className="font-serif text-2xl sm:text-[28px] font-normal text-white">
                        {tab === "login"
                            ? isEn
                                ? "Sign in to LECHSHOP"
                                : "Đăng nhập tài khoản"
                            : tab === "register"
                              ? isEn
                                  ? "Create an account"
                                  : "Đăng ký thành viên"
                              : isEn
                                ? "Reset password"
                                : "Khôi phục mật khẩu"}
                    </h2>
                    <p className="text-xs text-slate-400 mt-1.5">
                        {isEn
                            ? "Manage orders, balance & affiliate rewards"
                            : "Quản lý đơn hàng, số dư và hoa hồng Affiliate"}
                    </p>
                </div>

                {/* Tabs */}
                <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-white/[0.04] border border-white/10 mb-5 text-xs">
                    {[
                        { id: "login" as const, label: isEn ? "Sign in" : "Đăng nhập" },
                        { id: "register" as const, label: isEn ? "Register" : "Đăng ký" },
                        { id: "forgot" as const, label: isEn ? "Forgot" : "Quên MK" },
                    ].map((t) => (
                        <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                                setTab(t.id);
                                setError("");
                            }}
                            className={`py-2 rounded-xl font-medium transition cursor-pointer ${
                                tab === t.id
                                    ? "bg-white/[0.12] text-white border border-white/12 shadow-sm"
                                    : "text-slate-400 hover:text-slate-200"
                            }`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>

                {tab === "login" && (
                    <>
                        {/* Passkey & Google Dark Glass Pills */}
                        <div className="grid grid-cols-2 gap-2.5 mb-4">
                            <button
                                type="button"
                                onClick={() => handleQuickAuth("Passkey")}
                                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-xs font-medium text-slate-200 transition cursor-pointer"
                            >
                                <svg className="w-4 h-4 text-cyan-300" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" />
                                </svg>
                                <span>Passkey</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => handleQuickAuth("Google")}
                                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-xs font-medium text-slate-200 transition cursor-pointer"
                            >
                                <svg className="w-4 h-4" viewBox="0 0 24 24">
                                    <path fill="#E2E8F0" d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z" />
                                </svg>
                                <span>Google</span>
                            </button>
                        </div>

                        <div className="relative flex items-center gap-3 my-4">
                            <div className="h-px flex-1 bg-white/10" />
                            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
                                {isEn ? "or" : "hoặc"}
                            </span>
                            <div className="h-px flex-1 bg-white/10" />
                        </div>

                        <form onSubmit={handleLogin} className="space-y-3.5">
                            {error && (
                                <div className="px-3.5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-400/30 text-xs text-rose-200 text-center">
                                    {error}
                                </div>
                            )}
                            <div>
                                <label className="block text-[11px] font-medium text-slate-300 mb-1.5">
                                    {isEn ? "Phone number or Email" : "Số điện thoại / Email"}
                                </label>
                                <input
                                    type="text"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder={isEn ? "09xx xxx xxx or email" : "Nhập số điện thoại hoặc email"}
                                    className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-300/70 transition"
                                />
                            </div>
                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label className="text-[11px] font-medium text-slate-300">
                                        {isEn ? "Password" : "Mật khẩu"}
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => setTab("forgot")}
                                        className="text-[11px] text-cyan-300 hover:text-cyan-200 transition cursor-pointer"
                                    >
                                        {isEn ? "Forgot password?" : "Quên mật khẩu?"}
                                    </button>
                                </div>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-300/70 transition"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 rounded-xl bg-cyan-300 hover:bg-cyan-200 text-[#05070A] font-semibold text-sm transition shadow-[0_0_25px_rgba(103,232,249,0.25)] disabled:opacity-60 cursor-pointer"
                            >
                                {loading ? (isEn ? "Signing in..." : "Đang đăng nhập...") : isEn ? "Sign in" : "Đăng nhập"}
                            </button>
                        </form>
                    </>
                )}

                {tab === "register" && (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-[11px] font-medium text-slate-300 mb-1.5">
                                {isEn ? "Full name" : "Họ và tên"}
                            </label>
                            <input
                                type="text"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                placeholder={isEn ? "Your name" : "Nguyễn Văn A"}
                                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-300/70 transition"
                            />
                        </div>
                        <div>
                            <label className="block text-[11px] font-medium text-slate-300 mb-1.5">
                                {isEn ? "Phone number / Email" : "Số điện thoại / Email"}
                            </label>
                            <input
                                type="text"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="09xx xxx xxx"
                                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-300/70 transition"
                            />
                        </div>
                        <a
                            href={zaloUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block w-full text-center py-3 rounded-xl bg-white/[0.1] hover:bg-white/[0.16] border border-white/15 text-sm font-semibold text-white transition"
                        >
                            {isEn ? "Request Partner / Member Account via Zalo" : "Đăng ký nhanh qua Zalo Admin"}
                        </a>
                        <p className="text-[11px] text-center text-slate-400">
                            {isEn ? "Admin verifies & activates accounts within 1–3 minutes." : "Admin kích hoạt tài khoản thành viên & Affiliate trong 1–3 phút."}
                        </p>
                    </div>
                )}

                {tab === "forgot" && (
                    <div className="space-y-4">
                        <p className="text-xs text-slate-300 leading-relaxed bg-white/[0.04] border border-white/10 rounded-2xl p-4">
                            {isEn
                                ? "To protect your balance and affiliate commissions, password resets are verified directly by LECHSHOP Support."
                                : "Để bảo vệ số dư và hoa hồng Affiliate, yêu cầu cấp lại mật khẩu được xác minh trực tiếp qua bộ phận hỗ trợ LECHSHOP."}
                        </p>
                        <a
                            href={zaloUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block w-full text-center py-3 rounded-xl bg-cyan-300 hover:bg-cyan-200 text-[#05070A] font-semibold text-sm transition"
                        >
                            {isEn ? "Contact Support on Zalo" : "Liên hệ Zalo cấp lại mật khẩu"}
                        </a>
                    </div>
                )}
            </div>
        </div>
    );
}
