"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSiteConfig } from "@/hooks/use-site-config";
import { useZenin } from "./ui";

export function ZeninHeader() {
    const pathname = usePathname();
    const isHome = pathname === "/";
    const {
        openLookup,
        currency,
        setCurrency,
        language,
        formatPrice,
        user,
        openAuth,
        openDeposit,
        logout,
        showToast,
    } = useZenin();
    const [menuOpen, setMenuOpen] = useState(false);
    const [openDropdown, setOpenDropdown] = useState<"currency" | "account" | null>(null);
    const rightRef = useRef<HTMLDivElement>(null);

    const anchor = (hash: string) => (isHome ? hash : `/${hash}`);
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
        showToast(next === "USD" ? "Đã chuyển tiền tệ sang USD ($)" : "Đã chuyển tiền tệ sang VND (₫)");
    };

    const shortName = user?.fullName ? user.fullName.trim().split(/\s+/).slice(-1)[0] || user.fullName : "";
    const avatarInitial = shortName ? shortName[0].toUpperCase() : "D";

    return (
        <header className="sticky top-0 z-40 w-full bg-[#070709]/80 backdrop-blur-xl border-b border-white/[0.07] text-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
                {/* Left: Isometric Cube Logo + Nav */}
                <div className="flex items-center gap-8">
                    <Link href="/" className="flex items-center gap-2.5 group shrink-0">
                        <div className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/15 flex items-center justify-center group-hover:border-white/35 transition-colors">
                            <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none">
                                <path
                                    d="M12 2L20.5 7V17L12 22L3.5 17V7L12 2Z"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinejoin="round"
                                />
                                <path
                                    d="M12 22V12M12 12L20.5 7M12 12L3.5 7"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </div>
                        <span className="font-display font-bold text-lg sm:text-xl tracking-tight text-white">
                            lechshop
                        </span>
                    </Link>

                    <nav className="hidden md:flex items-center gap-1">
                        <Link
                            href={anchor("#san-pham")}
                            className="px-3.5 py-2 rounded-full text-sm font-medium text-white bg-white/[0.08] border border-white/10"
                        >
                            {isEn ? "Store" : "Cửa hàng"}
                        </Link>
                        <Link
                            href={anchor("#san-pham")}
                            className="px-3.5 py-2 rounded-full text-sm font-medium text-zinc-400 hover:text-white transition-colors"
                        >
                            {isEn ? "Products" : "Sản phẩm"}
                        </Link>
                        <Link
                            href={anchor("#dac-quyen")}
                            className="px-3.5 py-2 rounded-full text-sm font-medium text-zinc-400 hover:text-white transition-colors"
                        >
                            {isEn ? "Perks" : "Đặc quyền"}
                        </Link>
                        <Link
                            href={anchor("#thanh-toan")}
                            className="px-3.5 py-2 rounded-full text-sm font-medium text-zinc-400 hover:text-white transition-colors"
                        >
                            {isEn ? "Guarantee" : "Cam kết"}
                        </Link>
                    </nav>
                </div>

                {/* Right: Currency + White Deposit Pill + Avatar/Login + Mobile Hamburger */}
                <div ref={rightRef} className="relative flex items-center gap-2.5 sm:gap-3">
                    {/* Currency Dropdown */}
                    <div className="relative hidden sm:block">
                        <button
                            type="button"
                            onClick={() => setOpenDropdown((v) => (v === "currency" ? null : "currency"))}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-medium text-zinc-300 transition cursor-pointer"
                        >
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            <span>{currency === "VND" ? "VND ₫" : "USD $"}</span>
                        </button>
                        {openDropdown === "currency" && (
                            <div className="absolute right-0 mt-2 w-44 rounded-2xl bg-[#111216] border border-white/15 shadow-2xl p-1.5 z-50">
                                {[
                                    { code: "VND" as const, label: "VND (₫) — Việt Nam" },
                                    { code: "USD" as const, label: "USD ($) — Global" },
                                ].map((item) => (
                                    <button
                                        key={item.code}
                                        type="button"
                                        onClick={() => selectCurrency(item.code)}
                                        className={`w-full px-3 py-2 rounded-xl text-left text-xs transition cursor-pointer ${
                                            currency === item.code
                                                ? "bg-white text-[#070709] font-semibold"
                                                : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                                        }`}
                                    >
                                        {item.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Primary White Pill Deposit Button */}
                    <button
                        type="button"
                        onClick={openDeposit}
                        className="flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full bg-white text-[#070709] hover:bg-zinc-200 active:scale-[0.98] transition-all text-xs sm:text-sm font-semibold shadow-sm cursor-pointer"
                    >
                        <span className="font-bold">{formatPrice(user?.balance ?? 0)}</span>
                        <span className="w-[1px] h-3.5 bg-black/20" />
                        <span>{isEn ? "+ Top up" : "+ Nạp"}</span>
                    </button>

                    {/* Login Button OR User Avatar Pill */}
                    {!user ? (
                        <button
                            type="button"
                            onClick={openAuth}
                            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#14151A] hover:bg-[#1C1E26] border border-white/12 text-xs sm:text-sm font-semibold text-white transition cursor-pointer"
                        >
                            <span>{isEn ? "Sign in" : "Đăng nhập"}</span>
                        </button>
                    ) : (
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setOpenDropdown((v) => (v === "account" ? null : "account"))}
                                className="w-9 h-9 rounded-full bg-white text-[#070709] font-display font-bold text-sm flex items-center justify-center hover:ring-2 hover:ring-white/30 transition-all cursor-pointer"
                                title={user.fullName}
                            >
                                {avatarInitial}
                            </button>

                            {openDropdown === "account" && (
                                <div className="absolute right-0 mt-2.5 w-72 rounded-2xl bg-[#111216] border border-white/15 shadow-2xl p-4 z-50 text-white">
                                    <div className="flex items-center gap-3 pb-3.5 border-b border-white/10">
                                        <div className="w-10 h-10 rounded-full bg-white text-[#070709] font-display text-sm font-bold flex items-center justify-center shrink-0">
                                            {avatarInitial}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="text-sm font-semibold text-white truncate">{user.fullName}</div>
                                            <div className="text-[11px] text-zinc-400 font-mono truncate">{user.phone}</div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2 my-3">
                                        <div className="rounded-xl bg-[#090A0D] border border-white/10 px-3 py-2">
                                            <div className="text-[9px] font-mono uppercase text-zinc-400">SỐ DƯ</div>
                                            <div className="font-mono text-sm font-bold text-white mt-0.5">
                                                {formatPrice(user.balance || 0)}
                                            </div>
                                        </div>
                                        <div className="rounded-xl bg-[#090A0D] border border-white/10 px-3 py-2">
                                            <div className="text-[9px] font-mono uppercase text-zinc-400">CẤP ĐỘ</div>
                                            <div className="font-mono text-sm font-bold text-emerald-400 mt-0.5">
                                                {user.level || "VIP"}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-1.5 text-xs">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setOpenDropdown(null);
                                                openDeposit();
                                            }}
                                            className="px-3 py-2 rounded-xl bg-white text-[#070709] font-semibold transition text-left cursor-pointer"
                                        >
                                            Nạp tiền
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setOpenDropdown(null);
                                                openLookup();
                                            }}
                                            className="px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-zinc-200 transition text-left cursor-pointer"
                                        >
                                            Tra cứu đơn
                                        </button>
                                        <Link
                                            href="/gioi-thieu-ban-be"
                                            onClick={() => setOpenDropdown(null)}
                                            className="px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-zinc-200 transition text-left"
                                        >
                                            Affiliate
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setOpenDropdown(null);
                                                logout();
                                                showToast("Đã đăng xuất.");
                                            }}
                                            className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/25 text-rose-200 transition text-left cursor-pointer"
                                        >
                                            Đăng xuất
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Mobile Hamburger */}
                    <button
                        type="button"
                        onClick={() => setMenuOpen((v) => !v)}
                        aria-label="Menu"
                        className="md:hidden w-9 h-9 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-white"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            {menuOpen ? (
                                <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
                            ) : (
                                <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
                            )}
                        </svg>
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {menuOpen && (
                <div className="md:hidden border-t border-white/[0.07] bg-[#0B0C10] px-4 py-3 space-y-1">
                    <Link
                        href={anchor("#san-pham")}
                        onClick={() => setMenuOpen(false)}
                        className="block px-3 py-2 rounded-xl text-sm text-zinc-200 hover:bg-white/[0.06]"
                    >
                        Cửa hàng &amp; Sản phẩm
                    </Link>
                    <Link
                        href={anchor("#dac-quyen")}
                        onClick={() => setMenuOpen(false)}
                        className="block px-3 py-2 rounded-xl text-sm text-zinc-200 hover:bg-white/[0.06]"
                    >
                        Đặc quyền
                    </Link>
                    <Link
                        href={anchor("#thanh-toan")}
                        onClick={() => setMenuOpen(false)}
                        className="block px-3 py-2 rounded-xl text-sm text-zinc-200 hover:bg-white/[0.06]"
                    >
                        Cam kết &amp; Thanh toán
                    </Link>
                    <button
                        type="button"
                        onClick={() => {
                            setMenuOpen(false);
                            openLookup();
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-sm text-zinc-200 hover:bg-white/[0.06]"
                    >
                        Tra cứu đơn hàng
                    </button>
                    {!user && (
                        <button
                            type="button"
                            onClick={() => {
                                setMenuOpen(false);
                                openAuth();
                            }}
                            className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-white bg-white/[0.08]"
                        >
                            Đăng nhập / Đăng ký
                        </button>
                    )}
                </div>
            )}
        </header>
    );
}

export function ZeninFooter({ onSelectCategory }: { onSelectCategory?: (cat: string) => void }) {
    const config = useSiteConfig();
    const { openDeposit } = useZenin();
    void onSelectCategory;

    return (
        <footer className="mt-16 border-t border-white/[0.07] bg-[#060608] pt-14 pb-12 text-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/[0.06]">
                    <div className="lg:col-span-2 space-y-4">
                        <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-white/[0.07] border border-white/15 flex items-center justify-center">
                                <svg
                                    className="w-4 h-4 text-white"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <path d="M12 2L20.5 7V17L12 22L3.5 17V7L12 2Z" />
                                </svg>
                            </div>
                            <span className="font-display font-bold text-lg text-white">lechshop</span>
                        </div>
                        <p className="text-sm text-zinc-400 max-w-xs leading-relaxed">
                            Cộng đồng, độ tin cậy, tốc độ tự động. Hệ thống cung cấp tài khoản AI &amp; phần mềm bản quyền hàng đầu Việt Nam.
                        </p>
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.08] text-xs text-zinc-300">
                            <span className="w-2 h-2 rounded-full bg-emerald-400" />
                            <span>Hệ thống nạp tự động 24/7 đang hoạt động</span>
                        </div>
                    </div>

                    <div>
                        <h4 className="font-display font-bold text-sm text-white mb-4">Cửa hàng</h4>
                        <ul className="space-y-2.5 text-sm text-zinc-400">
                            <li>
                                <Link href="/#san-pham" className="hover:text-white transition-colors">
                                    Bảng giá tổng hợp
                                </Link>
                            </li>
                            <li>
                                <Link href="/#san-pham" className="hover:text-white transition-colors">
                                    Tài khoản AI Premium
                                </Link>
                            </li>
                            <li>
                                <Link href="/#san-pham" className="hover:text-white transition-colors">
                                    Thiết kế &amp; Edit Video
                                </Link>
                            </li>
                            <li>
                                <Link href="/#san-pham" className="hover:text-white transition-colors">
                                    Dịch vụ giải trí 4K
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-display font-bold text-sm text-white mb-4">Hỗ trợ</h4>
                        <ul className="space-y-2.5 text-sm text-zinc-400">
                            <li>
                                <Link href="/chinh-sach-bao-hanh" className="hover:text-white transition-colors">
                                    Chính sách bảo hành 1 đổi 1
                                </Link>
                            </li>
                            <li>
                                <button
                                    type="button"
                                    onClick={openDeposit}
                                    className="hover:text-white transition-colors cursor-pointer"
                                >
                                    Hướng dẫn nạp tiền tự động
                                </button>
                            </li>
                            <li>
                                <Link href="/#thanh-toan" className="hover:text-white transition-colors">
                                    Thanh toán VietQR / PayPal / USDT
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-display font-bold text-sm text-white mb-4">Liên hệ</h4>
                        <ul className="space-y-2.5 text-sm text-zinc-400">
                            <li className="text-zinc-300">{config.email || "ducnguyen27112005@gmail.com"}</li>
                            <li>
                                Hotline: <span className="text-white">{config.phone || "0344.948.165"}</span>
                            </li>
                            <li>Zalo CSKH: 24/7</li>
                        </ul>
                    </div>
                </div>

                <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
                    <div>© 2026 LECHSHOP.COM. All rights reserved.</div>
                    <div className="flex items-center gap-6">
                        <Link href="/chinh-sach-ho-tro" className="hover:text-zinc-300">
                            Điều khoản dịch vụ
                        </Link>
                        <Link href="/chinh-sach-bao-mat" className="hover:text-zinc-300">
                            Chính sách bảo mật
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
