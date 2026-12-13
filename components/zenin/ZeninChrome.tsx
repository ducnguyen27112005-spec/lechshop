"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSiteConfig } from "@/hooks/use-site-config";
import { ALL_CATEGORY, useCatalog } from "./data";
import { useZenin } from "./ui";
import LechLogoMascot from "./LechLogoMascot";

export function ZeninHeader() {
    const pathname = usePathname();
    const isHome = pathname === "/";
    const config = useSiteConfig();
    const {
        openLookup,
        introStage,
        currency,
        setCurrency,
        language,
        setLanguage,
        formatPrice,
        user,
        openAuth,
        openDeposit,
        logout,
        showToast,
    } = useZenin();
    const [menuOpen, setMenuOpen] = useState(false);
    const [openDropdown, setOpenDropdown] = useState<"currency" | "language" | "account" | null>(null);
    const rightRef = useRef<HTMLDivElement>(null);

    const anchor = (hash: string) => (isHome ? hash : `/${hash}`);
    const navVisible = !isHome || introStage === "fly" || introStage === "done";
    const logoVisible = !isHome || introStage === "done";
    const isEn = language === "EN";

    useEffect(() => {
        const handleOutside = (e: MouseEvent) => {
            if (rightRef.current && !rightRef.current.contains(e.target as Node)) {
                setOpenDropdown(null);
            }
        };
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpenDropdown(null);
        };
        document.addEventListener("mousedown", handleOutside);
        document.addEventListener("keydown", handleEsc);
        return () => {
            document.removeEventListener("mousedown", handleOutside);
            document.removeEventListener("keydown", handleEsc);
        };
    }, []);

    const selectCurrency = (next: "VND" | "USD") => {
        setCurrency(next);
        setOpenDropdown(null);
        showToast(
            next === "USD"
                ? isEn
                    ? "Currency set to USD ($)"
                    : "Đã chuyển tiền tệ sang USD ($)"
                : isEn
                  ? "Currency set to VND (₫)"
                  : "Đã chuyển tiền tệ sang VND (₫)"
        );
    };

    const selectLanguage = (next: "VI" | "EN") => {
        setLanguage(next);
        setOpenDropdown(null);
        showToast(next === "EN" ? "Language switched to English" : "Đã chuyển ngôn ngữ sang Tiếng Việt");
    };

    const initials = user?.fullName
        ? user.fullName
              .trim()
              .split(/\s+/)
              .slice(-2)
              .map((w) => w[0]?.toUpperCase())
              .join("")
        : "LS";

    const shortName = user?.fullName
        ? user.fullName.trim().split(/\s+/).slice(-1)[0] || user.fullName
        : "";
    const avatarInitial = shortName ? shortName[0].toUpperCase() : initials[0] || "L";

    return (
        <header
            className={`relative z-40 w-full text-white ${
                isHome ? "pt-3 sm:pt-4 px-3 sm:px-6" : "py-3 px-3 sm:px-6 bg-[#05070A]"
            }`}
        >
            <div className="max-w-6xl mx-auto rounded-full bg-[#070B12]/75 backdrop-blur-xl border border-white/10 px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 lg:grid lg:grid-cols-[1fr_auto_1fr]">
                {/* Left nav (Desktop) */}
                <nav
                    className={`hidden lg:flex items-center justify-self-start gap-6 xl:gap-7 text-[13px] font-medium text-slate-300 whitespace-nowrap transition-all duration-[800ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        navVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2 pointer-events-none"
                    }`}
                >
                    <button
                        onClick={() => openLookup()}
                        className="hover:text-cyan-300 transition whitespace-nowrap cursor-pointer"
                    >
                        {isEn ? "Track Order" : "Tra cứu đơn"}
                    </button>
                    <Link href={anchor("#cua-hang")} className="hover:text-white transition whitespace-nowrap">
                        {isEn ? "Store" : "Cửa hàng"}
                    </Link>
                    <Link href={anchor("#cua-hang")} className="hover:text-white transition whitespace-nowrap">
                        {isEn ? "Products" : "Sản phẩm"}
                    </Link>
                </nav>

                {/* Mobile & Tablet hamburger */}
                <button
                    onClick={() => setMenuOpen((v) => !v)}
                    aria-label={isEn ? "Open menu" : "Mở menu"}
                    aria-expanded={menuOpen}
                    className={`lg:hidden shrink-0 w-10 h-10 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 flex items-center justify-center text-white transition-opacity duration-500 ${
                        navVisible ? "opacity-100" : "opacity-0 pointer-events-none"
                    }`}
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        {menuOpen ? (
                            <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
                        ) : (
                            <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
                        )}
                    </svg>
                </button>

                {/* Center brand (2/3 3D Mascot Logo + LECHSHOP) */}
                <Link
                    href="/"
                    className={`shrink-0 justify-self-center flex items-center gap-2.5 group whitespace-nowrap transition-opacity duration-300 ${
                        logoVisible ? "opacity-100" : "opacity-0"
                    }`}
                >
                    <LechLogoMascot size={38} className="shrink-0 transition-transform duration-300 group-hover:scale-105" />
                    <span className="font-sans font-bold text-base sm:text-lg tracking-[0.14em] text-white">LECHSHOP</span>
                </Link>

                {/* Right pill cluster: Currency + Language + Login / Account Avatar (NO Cart) */}
                <div
                    ref={rightRef}
                    className={`relative justify-self-end flex items-center gap-2 sm:gap-2.5 whitespace-nowrap transition-all duration-[800ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        navVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2 pointer-events-none"
                    }`}
                >
                    {/* Currency Dropdown */}
                    <div className="relative hidden sm:block">
                        <button
                            type="button"
                            onClick={() => setOpenDropdown((v) => (v === "currency" ? null : "currency"))}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-[12px] font-medium text-slate-200 whitespace-nowrap transition cursor-pointer backdrop-blur-md"
                        >
                            <span className="text-[13px] leading-none">{currency === "VND" ? "🇻🇳" : "🇺🇸"}</span>
                            <span className="font-mono tracking-tight">{currency === "VND" ? "VND (₫)" : "USD ($)"}</span>
                            <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>
                        {openDropdown === "currency" && (
                            <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-[#05070A]/92 backdrop-blur-xl border border-white/12 shadow-[0_20px_50px_rgba(0,0,0,0.8)] p-1.5 z-50">
                                {[
                                    { code: "VND" as const, flag: "🇻🇳", label: "VND (₫)", sub: "Việt Nam Đồng" },
                                    { code: "USD" as const, flag: "🇺🇸", label: "USD ($)", sub: "US Dollar" },
                                ].map((item) => (
                                    <button
                                        key={item.code}
                                        type="button"
                                        onClick={() => selectCurrency(item.code)}
                                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs transition cursor-pointer ${
                                            currency === item.code
                                                ? "bg-white/[0.1] text-cyan-300 border border-white/12"
                                                : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                                        }`}
                                    >
                                        <span className="flex items-center gap-2">
                                            <span>{item.flag}</span>
                                            <span className="font-mono font-semibold">{item.label}</span>
                                        </span>
                                        <span className="text-[10px] text-slate-400">{item.sub}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Language Dropdown */}
                    <div className="relative hidden md:block">
                        <button
                            type="button"
                            onClick={() => setOpenDropdown((v) => (v === "language" ? null : "language"))}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-[12px] font-medium text-slate-200 whitespace-nowrap transition cursor-pointer backdrop-blur-md"
                        >
                            <span className="text-[13px] leading-none">{language === "VI" ? "🇻🇳" : "🇬🇧"}</span>
                            <span className="font-mono tracking-tight">{language}</span>
                            <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>
                        {openDropdown === "language" && (
                            <div className="absolute right-0 mt-2 w-44 rounded-2xl bg-[#05070A]/92 backdrop-blur-xl border border-white/12 shadow-[0_20px_50px_rgba(0,0,0,0.8)] p-1.5 z-50">
                                {[
                                    { code: "VI" as const, flag: "🇻🇳", label: "Tiếng Việt (VI)" },
                                    { code: "EN" as const, flag: "🇬🇧", label: "English (EN)" },
                                ].map((item) => (
                                    <button
                                        key={item.code}
                                        type="button"
                                        onClick={() => selectLanguage(item.code)}
                                        className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-left text-xs transition cursor-pointer ${
                                            language === item.code
                                                ? "bg-white/[0.1] text-cyan-300 border border-white/12"
                                                : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                                        }`}
                                    >
                                        <span>{item.flag}</span>
                                        <span className="font-medium">{item.label}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Balance & Top-up Pill */}
                    <div className="hidden sm:inline-flex items-center rounded-full bg-white/[0.06] border border-white/12 text-[12px] backdrop-blur-md overflow-hidden">
                        <button
                            type="button"
                            onClick={openDeposit}
                            className="pl-3.5 pr-2.5 py-1.5 font-mono font-semibold text-white hover:text-cyan-200 transition cursor-pointer"
                            title={isEn ? "Account balance" : "Số dư tài khoản"}
                        >
                            {formatPrice(user?.balance ?? 0)}
                        </button>
                        <span className="h-3.5 w-px bg-white/15 shrink-0" aria-hidden="true" />
                        <button
                            type="button"
                            onClick={openDeposit}
                            className="pl-2.5 pr-3.5 py-1.5 font-semibold text-cyan-300 hover:text-cyan-200 hover:bg-white/[0.06] transition cursor-pointer whitespace-nowrap"
                        >
                            {isEn ? "+ Top up" : "+ Nạp"}
                        </button>
                    </div>

                    {/* Login Pill OR Account Avatar + Popover */}
                    {!user ? (
                        <button
                            type="button"
                            onClick={openAuth}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/12 text-[12px] font-semibold text-white whitespace-nowrap transition cursor-pointer backdrop-blur-md"
                        >
                            <svg className="w-3.5 h-3.5 text-cyan-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.5 20.25a7.5 7.5 0 0115 0" />
                            </svg>
                            <span>{isEn ? "Sign in" : "Đăng nhập"}</span>
                        </button>
                    ) : (
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setOpenDropdown((v) => (v === "account" ? null : "account"))}
                                className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/12 text-[12px] font-medium text-white whitespace-nowrap transition cursor-pointer backdrop-blur-md"
                            >
                                <span className="w-6 h-6 rounded-full bg-cyan-400/20 border border-cyan-300/50 text-cyan-200 font-mono text-[11px] font-bold flex items-center justify-center">
                                    {avatarInitial}
                                </span>
                                <span className="hidden sm:inline max-w-[96px] truncate">{shortName}</span>
                                <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>

                            {openDropdown === "account" && (
                                <div className="absolute right-0 mt-2.5 w-72 rounded-2xl bg-[#05070A]/95 backdrop-blur-2xl border border-white/12 shadow-[0_24px_70px_rgba(0,0,0,0.85)] p-4 z-50 text-white">
                                    {/* Account Info Header */}
                                    <div className="flex items-center gap-3 pb-3.5 border-b border-white/10">
                                        <div className="w-10 h-10 rounded-full bg-cyan-300/15 border border-cyan-300/40 text-cyan-200 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                                            {initials}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-1.5">
                                                <span className="text-sm font-semibold text-white truncate">{user.fullName}</span>
                                                <span className="px-1.5 py-0.5 rounded-full bg-cyan-300/15 border border-cyan-300/30 font-mono text-[9px] font-semibold text-cyan-300 shrink-0">
                                                    VIP
                                                </span>
                                            </div>
                                            <div className="text-[11px] text-slate-400 font-mono truncate">{user.phone}</div>
                                        </div>
                                    </div>

                                    {/* Balance & Level */}
                                    <div className="grid grid-cols-2 gap-2 my-3">
                                        <div className="rounded-xl bg-white/[0.04] border border-white/10 px-3 py-2">
                                            <div className="text-[9px] font-mono uppercase tracking-wider text-slate-400">
                                                {isEn ? "BALANCE" : "SỐ DƯ"}
                                            </div>
                                            <div className="font-mono text-sm font-bold text-cyan-300 mt-0.5">
                                                {formatPrice(user.balance || 0)}
                                            </div>
                                        </div>
                                        <div className="rounded-xl bg-white/[0.04] border border-white/10 px-3 py-2">
                                            <div className="text-[9px] font-mono uppercase tracking-wider text-slate-400">
                                                {isEn ? "LEVEL" : "CẤP ĐỘ"}
                                            </div>
                                            <div className="font-mono text-sm font-bold text-emerald-300 mt-0.5">
                                                {user.level || "Partner"}
                                            </div>
                                        </div>
                                    </div>

                                    {/* 6-Button Grid */}
                                    <div className="grid grid-cols-2 gap-1.5 text-xs">
                                        <Link
                                            href="/gioi-thieu-ban-be"
                                            onClick={() => setOpenDropdown(null)}
                                            className="px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-slate-200 transition text-left"
                                        >
                                            {isEn ? "Profile" : "Trang cá nhân"}
                                        </Link>
                                        <Link
                                            href="/gioi-thieu-ban-be"
                                            onClick={() => setOpenDropdown(null)}
                                            className="px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-slate-200 transition text-left"
                                        >
                                            {isEn ? "Settings" : "Cài đặt"}
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setOpenDropdown(null);
                                                openDeposit();
                                            }}
                                            className="px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-cyan-300 transition text-left cursor-pointer"
                                        >
                                            {isEn ? "Top up" : "Nạp tiền"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setOpenDropdown(null);
                                                openLookup();
                                            }}
                                            className="px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-slate-200 transition text-left cursor-pointer"
                                        >
                                            {isEn ? "History" : "Nhật ký"}
                                        </button>
                                        <Link
                                            href="/gioi-thieu-ban-be"
                                            onClick={() => setOpenDropdown(null)}
                                            className="px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-cyan-300 transition text-left"
                                        >
                                            {isEn ? "Affiliate" : "Kiếm tiền Affiliate"}
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setOpenDropdown(null);
                                                logout();
                                                showToast(isEn ? "Signed out." : "Đã đăng xuất.");
                                            }}
                                            className="px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-400/25 text-rose-200 transition text-left cursor-pointer"
                                        >
                                            {isEn ? "Sign out" : "Đăng xuất"}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Mobile & Tablet menu panel */}
            {menuOpen && (
                <div className="lg:hidden absolute left-4 right-4 top-[76px] bg-[#05070A]/95 backdrop-blur-2xl border border-white/12 rounded-2xl p-3 z-50 shadow-2xl">
                    <div className="flex flex-wrap items-center gap-2 px-2 pb-3 mb-2 border-b border-white/10">
                        <button
                            type="button"
                            onClick={() => selectCurrency(currency === "VND" ? "USD" : "VND")}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/12 text-xs font-medium text-slate-200"
                        >
                            <span>{currency === "VND" ? "🇻🇳" : "🇺🇸"}</span>
                            <span className="font-mono">{currency === "VND" ? "VND (₫)" : "USD ($)"}</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => selectLanguage(language === "VI" ? "EN" : "VI")}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/12 text-xs font-medium text-slate-200"
                        >
                            <span>{language === "VI" ? "🇻🇳" : "🇬🇧"}</span>
                            <span className="font-mono">{language}</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setMenuOpen(false);
                                openDeposit();
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/12 text-xs font-semibold text-cyan-300"
                        >
                            <span className="font-mono text-white">{formatPrice(user?.balance ?? 0)}</span>
                            <span className="text-white/25">|</span>
                            <span>{isEn ? "+ Top up" : "+ Nạp"}</span>
                        </button>
                        {!user ? (
                            <button
                                type="button"
                                onClick={() => {
                                    setMenuOpen(false);
                                    openAuth();
                                }}
                                className="ml-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.1] border border-white/12 text-white text-xs font-semibold"
                            >
                                {isEn ? "Sign in" : "Đăng nhập"}
                            </button>
                        ) : (
                            <Link
                                href="/gioi-thieu-ban-be"
                                onClick={() => setMenuOpen(false)}
                                className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cyan-300/15 border border-cyan-300/35 text-cyan-200 text-xs font-semibold"
                            >
                                {user.fullName}
                            </Link>
                        )}
                    </div>
                    {[
                        { label: isEn ? "Home" : "Trang chủ", href: "/" },
                        { label: isEn ? "Categories" : "Danh mục", href: anchor("#dac-quyen") },
                        { label: isEn ? "Store & Products" : "Cửa hàng & Sản phẩm", href: anchor("#cua-hang") },
                        { label: isEn ? "Guarantee" : "Cam kết", href: anchor("#cam-ket") },
                        { label: isEn ? "Contact" : "Liên hệ", href: "#lien-he" },
                    ].map((l) => (
                        <Link
                            key={l.label}
                            href={l.href}
                            onClick={() => setMenuOpen(false)}
                            className="block px-4 py-2.5 rounded-xl text-sm text-slate-200 hover:bg-white/10"
                        >
                            {l.label}
                        </Link>
                    ))}
                    <Link
                        href="/huong-dan"
                        onClick={() => setMenuOpen(false)}
                        className="block px-4 py-2.5 rounded-xl text-sm text-slate-200 hover:bg-white/10"
                    >
                        {isEn ? "Buying Guide" : "Hướng dẫn mua hàng"}
                    </Link>
                    <button
                        onClick={() => {
                            setMenuOpen(false);
                            openLookup();
                        }}
                        className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold text-cyan-300 hover:bg-white/10"
                    >
                        {isEn ? "Track Order" : "Tra cứu đơn hàng"}
                    </button>
                </div>
            )}
        </header>
    );
}

export function ZeninFooter({ onSelectCategory }: { onSelectCategory?: (cat: string) => void }) {
    const router = useRouter();
    const config = useSiteConfig();
    const { openLookup } = useZenin();
    const { products } = useCatalog();

    const categories: string[] = [];
    products.forEach((p) => {
        if (!categories.includes(p.category)) categories.push(p.category);
    });

    const zalo = config.social?.zalo || "#";
    const phone = config.phone;

    const handleCategoryClick = (cat: string) => {
        if (onSelectCategory) {
            onSelectCategory(cat);
        } else {
            router.push("/#cua-hang");
        }
    };

    return (
        <footer id="lien-he" className="relative pt-24 overflow-hidden border-t border-white/[0.08] bg-[#05070A] text-white">
            <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-20">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-16 border-b border-white/[0.08]">
                    <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
                        <div>
                            <h4 className="text-sm font-semibold text-white mb-5">Cửa hàng</h4>
                            <ul className="space-y-3 text-xs sm:text-sm text-slate-400">
                                <li>
                                    <button onClick={() => handleCategoryClick(ALL_CATEGORY)} className="hover:text-white transition">
                                        Bảng giá tổng hợp
                                    </button>
                                </li>
                                {categories.slice(0, 4).map((c) => (
                                    <li key={c}>
                                        <button onClick={() => handleCategoryClick(c)} className="hover:text-white transition text-left">
                                            {c}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <h4 className="text-sm font-semibold text-white mb-5">Hỗ trợ</h4>
                            <ul className="space-y-3 text-xs sm:text-sm text-slate-400">
                                <li>
                                    <Link href="/chinh-sach-bao-hanh" className="hover:text-white transition">
                                        Chính sách bảo hành
                                    </Link>
                                </li>
                                <li>
                                    <button onClick={() => openLookup()} className="hover:text-cyan-300 transition">
                                        Tra cứu đơn hàng
                                    </button>
                                </li>
                                <li>
                                    <Link href="/huong-dan" className="hover:text-white transition">
                                        Hướng dẫn mua hàng
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/chinh-sach-ho-tro" className="hover:text-white transition">
                                        Chính sách hỗ trợ
                                    </Link>
                                </li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="text-sm font-semibold text-white mb-5">Liên hệ</h4>
                            <ul className="space-y-3 text-xs sm:text-sm text-slate-400">
                                {config.email && (
                                    <li>
                                        <a href={`mailto:${config.email}`} className="hover:text-cyan-300 transition break-all">
                                            {config.email}
                                        </a>
                                    </li>
                                )}
                                {phone && (
                                    <li>
                                        <a href={`tel:${phone}`} className="hover:text-white transition">
                                            Hotline: {phone}
                                        </a>
                                    </li>
                                )}
                                <li>
                                    <a href={zalo} target="_blank" rel="noopener noreferrer" className="hover:text-cyan-300 transition">
                                        Zalo CSKH 24/7
                                    </a>
                                </li>
                                <li>
                                    <Link href="/lien-he" className="hover:text-white transition">
                                        Trang liên hệ
                                    </Link>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div className="lg:col-span-5">
                        <h3 className="font-serif text-3xl sm:text-4xl font-normal text-white leading-tight mb-6">
                            Ưu đãi
                            <br />
                            dành cho sinh viên
                        </h3>
                        <Link
                            href="/uu-dai-sinh-vien"
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-void-950 text-xs sm:text-sm font-bold hover:bg-cyan-200 transition"
                        >
                            Nhận mã giảm giá →
                        </Link>
                        <p className="text-[11px] text-slate-500 mt-3">
                            Đăng ký bằng email sinh viên để nhận mã ưu đãi cho đơn hàng đầu tiên.
                        </p>
                    </div>
                </div>

                <div className="py-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-6">
                        <span>{config.copyright || "© LECHSHOP"}</span>
                        <Link href="/chinh-sach-bao-hanh" className="hover:text-white transition">
                            ĐIỀU KHOẢN DỊCH VỤ
                        </Link>
                        <Link href="/chinh-sach-bao-mat" className="hover:text-white transition">
                            CHÍNH SÁCH BẢO MẬT
                        </Link>
                    </div>
                    <div className="flex items-center gap-3">
                        <a
                            href={zalo}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Zalo"
                            className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-[10px] font-bold text-white hover:bg-white hover:text-void-950 transition"
                        >
                            Zalo
                        </a>
                        {phone && (
                            <a
                                href={`tel:${phone}`}
                                aria-label="Hotline"
                                className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-void-950 transition"
                            >
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                                    />
                                </svg>
                            </a>
                        )}
                        {config.social?.facebook && (
                            <a
                                href={config.social.facebook}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Facebook"
                                className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-void-950 transition"
                            >
                                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 2C6.48 2 2 6.14 2 11.25c0 2.91 1.45 5.5 3.72 7.2V22l3.4-1.87c.9.25 1.87.38 2.88.38 5.52 0 10-4.14 10-9.25S17.52 2 12 2zm1.04 12.46l-2.55-2.72-4.98 2.72 5.48-5.82 2.61 2.72 4.92-2.72-5.48 5.82z" />
                                </svg>
                            </a>
                        )}
                    </div>
                </div>
            </div>

            <div className="relative pt-6 pb-2 flex flex-col items-center justify-end overflow-hidden select-none pointer-events-none">
                <div className="footer-aurora-bottom absolute inset-0" />
                <div className="relative z-10 font-mono text-[11px] tracking-[0.32em] uppercase text-cyan-100/80 mb-1">
                    LECHSHOP.COM
                </div>
                <div className="relative z-10 footer-wordmark text-[18vw] sm:text-[156px] lg:text-[220px] leading-[0.82] font-normal">
                    Amplified
                </div>
            </div>
        </footer>
    );
}
