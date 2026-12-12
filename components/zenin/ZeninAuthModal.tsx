"use client";

import { useState } from "react";
import Link from "next/link";
import { useSiteConfig } from "@/hooks/use-site-config";
import { useZenin } from "./ui";
import LechLogoMascot from "./LechLogoMascot";

type AuthMode = "login" | "register" | "forgot";

export default function ZeninAuthModal() {
    const { authOpen, closeAuth, setAuthUser, language, showToast } = useZenin();
    const config = useSiteConfig();
    const isEn = language === "EN";

    const [mode, setMode] = useState<AuthMode>("login");
    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [fullName, setFullName] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    if (!authOpen) return null;

    const zaloUrl = config.social?.zalo || "/lien-he";

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!identifier.trim() || !password) {
            setError(
                isEn
                    ? "Please enter your email/phone and password."
                    : "Vui lòng nhập đầy đủ Email/Số điện thoại và mật khẩu."
            );
            return;
        }
        setLoading(true);
        setError("");
        try {
            const res = await fetch("/api/affiliate/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone: identifier.trim(), password }),
            });
            const data = await res.json();
            if (!res.ok) {
                setError(data.error || (isEn ? "Invalid credentials." : "Thông tin đăng nhập chưa đúng."));
            } else {
                setAuthUser(data.user);
                showToast(
                    isEn
                        ? `Welcome back, ${data.user.fullName}!`
                        : `Chào mừng ${data.user.fullName} quay trở lại!`
                );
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
                ? `${provider} sign-in is being activated. Please sign in with email/phone or contact Admin.`
                : `Đăng nhập nhanh bằng ${provider} đang được kích hoạt. Vui lòng dùng Email/SĐT hoặc liên hệ Admin.`
        );
    };

    const highlights = [
        {
            title: isEn ? "Authentic AI & Digital Accounts" : "Tài khoản & dịch vụ AI chính hãng",
            desc: isEn ? "Instant activation, clear 1-to-1 warranty" : "Kích hoạt nhanh, bảo hành rõ ràng",
            icon: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                </svg>
            ),
        },
        {
            title: isEn ? "Flexible Wallet & Payments" : "Nạp ví & thanh toán linh hoạt",
            desc: isEn
                ? "Manage balance, order history & earn Affiliate rewards"
                : "Quản lý số dư, lịch sử đơn và nhận hoa hồng Affiliate",
            icon: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 11-6 0H5.25A2.25 2.25 0 003 12m18 0v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 9m18 0V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v3" />
                </svg>
            ),
        },
        {
            title: isEn ? "1:1 Vietnamese Support" : "Hỗ trợ tiếng Việt 1:1",
            desc: isEn
                ? "Dedicated setup guidance and fast troubleshooting"
                : "Đồng hành cài đặt và xử lý sự cố nhanh chóng",
            icon: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
                </svg>
            ),
        },
    ];

    return (
        <div
            className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto"
            onClick={closeAuth}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-4xl my-auto rounded-3xl bg-[#05070A] border border-white/12 shadow-[0_30px_100px_rgba(0,0,0,0.9)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 text-white"
            >
                {/* LEFT COLUMN: Brand + Concentric Circles + 3 Highlights */}
                <div className="relative lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between bg-[#05070A] border-b lg:border-b-0 lg:border-r border-white/12 overflow-hidden">
                    {/* Subtle concentric circles & cyan ambient glow */}
                    <div className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 rounded-full border border-white/[0.05]" />
                    <div className="pointer-events-none absolute -bottom-10 -left-10 w-64 h-64 rounded-full border border-white/[0.06]" />
                    <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-cyan-400/12 blur-3xl" />

                    <div className="relative z-10">
                        <div className="flex items-center gap-2.5 mb-7">
                            <LechLogoMascot size={36} />
                            <span className="font-sans font-bold text-base tracking-[0.14em] text-white">LECHSHOP</span>
                        </div>

                        <h2 className="font-serif text-3xl sm:text-[36px] leading-[1.15] font-normal text-white">
                            {isEn ? "One account, all digital services." : "Một tài khoản, mọi dịch vụ số."}
                        </h2>
                        <p className="mt-3 text-sm text-slate-400 leading-relaxed">
                            {isEn
                                ? "Manage your orders, wallet balance, and Affiliate commissions on a single LECHSHOP account."
                                : "Quản lý đơn hàng, số dư ví và hoa hồng Affiliate trên một tài khoản LECHSHOP duy nhất."}
                        </p>
                    </div>

                    <div className="relative z-10 mt-8 space-y-4">
                        {highlights.map((item) => (
                            <div key={item.title} className="flex items-start gap-3.5">
                                <div className="w-9 h-9 rounded-xl bg-white/[0.05] border border-white/12 text-cyan-300 flex items-center justify-center shrink-0 mt-0.5">
                                    {item.icon}
                                </div>
                                <div>
                                    <div className="text-sm font-semibold text-white">{item.title}</div>
                                    <div className="text-xs text-slate-400 mt-0.5">{item.desc}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* RIGHT COLUMN: Centered Form */}
                <div className="relative lg:col-span-6 p-7 sm:p-10 bg-white/[0.02] backdrop-blur-2xl flex flex-col justify-center">
                    {/* Top-right Trang chủ & Close */}
                    <div className="flex items-center justify-end gap-3 mb-6">
                        <Link
                            href="/"
                            onClick={closeAuth}
                            className="text-xs font-medium text-slate-400 hover:text-cyan-300 transition"
                        >
                            {isEn ? "Home" : "Trang chủ"}
                        </Link>
                        <button
                            type="button"
                            onClick={closeAuth}
                            aria-label={isEn ? "Close" : "Đóng"}
                            className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/12 flex items-center justify-center text-slate-300 hover:text-white transition cursor-pointer"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
                            </svg>
                        </button>
                    </div>

                    <div className="w-full max-w-sm mx-auto">
                        <h3 className="font-serif text-2xl sm:text-3xl font-normal text-white">
                            {mode === "login"
                                ? isEn
                                    ? "Sign in"
                                    : "Đăng nhập"
                                : mode === "register"
                                  ? isEn
                                      ? "Create account"
                                      : "Đăng ký miễn phí"
                                  : isEn
                                    ? "Reset password"
                                    : "Quên mật khẩu"}
                        </h3>
                        <p className="text-xs text-slate-400 mt-1.5 mb-6">
                            {mode === "login"
                                ? isEn
                                    ? "Sign in to manage orders, balance and Affiliate commissions."
                                    : "Đăng nhập để quản lý đơn hàng, số dư và hoa hồng Affiliate."
                                : mode === "register"
                                  ? isEn
                                      ? "Create your LECHSHOP member & partner account."
                                      : "Tạo tài khoản thành viên & đối tác LECHSHOP."
                                  : isEn
                                    ? "Recover access to your LECHSHOP account."
                                    : "Khôi phục quyền truy cập tài khoản LECHSHOP."}
                        </p>

                        {mode === "login" && (
                            <>
                                {/* Quick Auth Buttons */}
                                <div className="space-y-2.5 mb-5">
                                    <button
                                        type="button"
                                        onClick={() => handleQuickAuth("Passkey")}
                                        className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-xs font-medium text-slate-100 transition cursor-pointer"
                                    >
                                        <svg className="w-4 h-4 text-cyan-300" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" />
                                        </svg>
                                        <span>{isEn ? "Sign in with Passkey" : "Đăng nhập bằng Passkey"}</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleQuickAuth("Google")}
                                        className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-xs font-medium text-slate-100 transition cursor-pointer"
                                    >
                                        <svg className="w-4 h-4" viewBox="0 0 24 24">
                                            <path fill="#E2E8F0" d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z" />
                                        </svg>
                                        <span>{isEn ? "Continue with Google" : "Tiếp tục với Google"}</span>
                                    </button>
                                </div>

                                <div className="relative flex items-center gap-3 my-4">
                                    <div className="h-px flex-1 bg-white/10" />
                                    <span className="text-[11px] text-slate-400">
                                        {isEn ? "or use email" : "hoặc dùng email"}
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
                                            Email
                                        </label>
                                        <input
                                            type="text"
                                            value={identifier}
                                            onChange={(e) => setIdentifier(e.target.value)}
                                            placeholder={isEn ? "name@example.com or phone" : "Email hoặc số điện thoại"}
                                            className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-300/70 transition"
                                        />
                                    </div>
                                    <div>
                                        <div className="flex items-center justify-between mb-1.5">
                                            <label className="text-[11px] font-medium text-slate-300">
                                                {isEn ? "Password" : "Mật khẩu"}
                                            </label>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setMode("forgot");
                                                    setError("");
                                                }}
                                                className="text-[11px] text-cyan-300 hover:text-cyan-200 transition cursor-pointer"
                                            >
                                                {isEn ? "Forgot password?" : "Quên mật khẩu?"}
                                            </button>
                                        </div>
                                        <div className="relative">
                                            <input
                                                type={showPassword ? "text" : "password"}
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                placeholder="••••••••"
                                                className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-white/[0.05] border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-300/70 transition"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword((v) => !v)}
                                                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition cursor-pointer"
                                            >
                                                {showPassword ? (
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                                                    </svg>
                                                ) : (
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    </svg>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full py-2.5 rounded-xl bg-cyan-300 hover:bg-cyan-200 text-[#05070A] font-semibold text-sm transition shadow-[0_0_24px_rgba(103,232,249,0.28)] disabled:opacity-60 cursor-pointer"
                                    >
                                        {loading ? (isEn ? "Signing in..." : "Đang đăng nhập...") : isEn ? "Sign in" : "Đăng nhập"}
                                    </button>
                                </form>

                                <p className="mt-5 text-center text-xs text-slate-400">
                                    {isEn ? "Don't have an account? " : "Chưa có tài khoản? "}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setMode("register");
                                            setError("");
                                        }}
                                        className="text-cyan-300 hover:text-cyan-200 font-medium cursor-pointer"
                                    >
                                        {isEn ? "Sign up free" : "Đăng ký miễn phí"}
                                    </button>
                                </p>
                            </>
                        )}

                        {mode === "register" && (
                            <div className="space-y-3.5">
                                <div>
                                    <label className="block text-[11px] font-medium text-slate-300 mb-1.5">
                                        {isEn ? "Full name" : "Họ và tên"}
                                    </label>
                                    <input
                                        type="text"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        placeholder={isEn ? "Your name" : "Nguyễn Văn A"}
                                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-300/70 transition"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-medium text-slate-300 mb-1.5">
                                        Email / {isEn ? "Phone" : "Số điện thoại"}
                                    </label>
                                    <input
                                        type="text"
                                        value={identifier}
                                        onChange={(e) => setIdentifier(e.target.value)}
                                        placeholder="name@example.com"
                                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-300/70 transition"
                                    />
                                </div>
                                <a
                                    href={zaloUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block w-full text-center py-2.5 rounded-xl bg-cyan-300 hover:bg-cyan-200 text-[#05070A] font-semibold text-sm transition"
                                >
                                    {isEn ? "Create Account via Zalo Support" : "Đăng ký miễn phí qua Zalo Admin"}
                                </a>
                                <p className="text-center text-xs text-slate-400 pt-1">
                                    {isEn ? "Already have an account? " : "Đã có tài khoản? "}
                                    <button
                                        type="button"
                                        onClick={() => setMode("login")}
                                        className="text-cyan-300 hover:text-cyan-200 font-medium cursor-pointer"
                                    >
                                        {isEn ? "Sign in" : "Đăng nhập"}
                                    </button>
                                </p>
                            </div>
                        )}

                        {mode === "forgot" && (
                            <div className="space-y-4">
                                <p className="text-xs text-slate-300 leading-relaxed bg-white/[0.04] border border-white/12 rounded-2xl p-4">
                                    {isEn
                                        ? "To protect your wallet balance and affiliate commissions, password resets are verified directly by LECHSHOP Support."
                                        : "Để bảo vệ số dư ví và hoa hồng Affiliate, yêu cầu cấp lại mật khẩu được xác minh trực tiếp qua bộ phận hỗ trợ LECHSHOP."}
                                </p>
                                <a
                                    href={zaloUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block w-full text-center py-2.5 rounded-xl bg-cyan-300 hover:bg-cyan-200 text-[#05070A] font-semibold text-sm transition"
                                >
                                    {isEn ? "Contact Support on Zalo" : "Liên hệ Zalo cấp lại mật khẩu"}
                                </a>
                                <button
                                    type="button"
                                    onClick={() => setMode("login")}
                                    className="w-full text-center text-xs text-slate-400 hover:text-white transition cursor-pointer"
                                >
                                    ← {isEn ? "Back to sign in" : "Quay lại đăng nhập"}
                                </button>
                            </div>
                        )}

                        <p className="mt-5 text-[11px] text-center text-slate-500">
                            {isEn
                                ? "Protected by LECHSHOP SSL encryption & 24/7 support."
                                : "Bảo mật bởi hệ thống LECHSHOP · Hỗ trợ 24/7."}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
