"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "@/contexts/CartContext";
import { useSiteConfig } from "@/hooks/use-site-config";
import { ALL_CATEGORY, useCatalog } from "./data";
import { useZenin } from "./ui";

export function WingMark({ className, id }: { className?: string; id: string }) {
    return (
        <svg className={className} viewBox="0 0 48 48" fill="none">
            <path
                d="M8 14C8 11.7909 9.79086 10 12 10H31C36.5228 10 41 14.4772 41 20C41 23.866 38.8053 27.2202 35.5882 28.8824L27.5 28.8824C24.4624 28.8824 22 31.3448 22 34.3824V38H15C11.134 38 8 34.866 8 31V14Z"
                fill={`url(#${id}1)`}
            />
            <path
                d="M16 19H33C35.2091 19 37 20.7909 37 23C37 25.2091 35.2091 27 33 27H22C18.6863 27 16 24.3137 16 21V19Z"
                fill={`url(#${id}2)`}
            />
            <defs>
                <linearGradient id={`${id}1`} x1="8" y1="10" x2="41" y2="38" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#FFFFFF" />
                    <stop offset="0.6" stopColor="#CBD5E1" />
                    <stop offset="1" stopColor="#64748B" />
                </linearGradient>
                <linearGradient id={`${id}2`} x1="16" y1="19" x2="37" y2="27" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#94A3B8" />
                    <stop offset="1" stopColor="#334155" />
                </linearGradient>
            </defs>
        </svg>
    );
}

export function ZeninHeader() {
    const pathname = usePathname();
    const isHome = pathname === "/";
    const { totalItems } = useCart();
    const { openCart, openLookup } = useZenin();
    const [menuOpen, setMenuOpen] = useState(false);

    const anchor = (hash: string) => (isHome ? hash : `/${hash}`);

    return (
        <header
            className={`relative z-40 w-full text-white ${
                isHome ? "bg-transparent" : "bg-[#05070A] border-b border-white/[0.08]"
            }`}
        >
            <div className="max-w-7xl mx-auto px-5 sm:px-8 h-20 sm:h-24 flex items-center justify-between">
                {/* Left nav */}
                <nav className="hidden md:flex items-center gap-8 text-[13px] font-medium text-slate-300">
                    <Link href={anchor("#dac-quyen")} className="hover:text-white transition">
                        Danh mục
                    </Link>
                    <Link href="/huong-dan" className="hover:text-white transition">
                        Hướng dẫn
                    </Link>
                    <button onClick={() => openLookup()} className="hover:text-cyan-300 transition">
                        Tra cứu đơn
                    </button>
                </nav>

                {/* Mobile hamburger */}
                <button
                    onClick={() => setMenuOpen((v) => !v)}
                    aria-label="Mở menu"
                    aria-expanded={menuOpen}
                    className="md:hidden w-10 h-10 rounded-full bg-white/[0.08] border border-white/15 flex items-center justify-center text-white"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        {menuOpen ? (
                            <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
                        ) : (
                            <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
                        )}
                    </svg>
                </button>

                {/* Center brand */}
                <Link href="/" className="flex items-center gap-2.5 group">
                    <WingMark id="nv" className="w-7 h-7 transition-transform duration-300 group-hover:scale-105" />
                    <span className="font-sans font-bold text-base sm:text-lg tracking-[0.12em] text-white">LECHSHOP</span>
                </Link>

                {/* Right nav + cart */}
                <div className="flex items-center gap-5 sm:gap-7 text-[13px] font-medium text-slate-300">
                    <Link href={anchor("#cua-hang")} className="hidden md:inline hover:text-white transition">
                        Cửa hàng
                    </Link>
                    <Link href={anchor("#cua-hang")} className="hidden md:inline hover:text-white transition">
                        Sản phẩm
                    </Link>
                    <a href="#lien-he" className="hidden sm:inline hover:text-white transition">
                        Liên hệ
                    </a>
                    <button
                        onClick={openCart}
                        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 text-xs font-semibold text-white transition"
                    >
                        <span>Giỏ hàng</span>
                        <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-cyan-300 text-void-950 font-mono text-[11px] font-bold">
                            {totalItems}
                        </span>
                    </button>
                </div>
            </div>

            {/* Mobile menu panel */}
            {menuOpen && (
                <div className="md:hidden absolute left-4 right-4 top-[72px] zenin-glass rounded-2xl p-3 z-50">
                    {[
                        { label: "Trang chủ", href: "/" },
                        { label: "Danh mục", href: anchor("#dac-quyen") },
                        { label: "Cửa hàng & Sản phẩm", href: anchor("#cua-hang") },
                        { label: "Cam kết", href: anchor("#cam-ket") },
                        { label: "Liên hệ", href: "#lien-he" },
                    ].map((l) => (
                        <Link
                            key={l.label}
                            href={l.href}
                            onClick={() => setMenuOpen(false)}
                            className="block px-4 py-3 rounded-xl text-sm text-slate-200 hover:bg-white/10"
                        >
                            {l.label}
                        </Link>
                    ))}
                    <Link
                        href="/huong-dan"
                        onClick={() => setMenuOpen(false)}
                        className="block px-4 py-3 rounded-xl text-sm text-slate-200 hover:bg-white/10"
                    >
                        Hướng dẫn mua hàng
                    </Link>
                    <button
                        onClick={() => {
                            setMenuOpen(false);
                            openLookup();
                        }}
                        className="w-full text-left px-4 py-3 rounded-xl text-sm font-semibold text-cyan-300 hover:bg-white/10"
                    >
                        Tra cứu đơn hàng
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
