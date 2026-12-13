"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSiteConfig } from "@/hooks/use-site-config";
import { ALL_CATEGORY, useCatalog, ZProduct } from "./data";
import { useZenin } from "./ui";
import { ZeninHeader, ZeninFooter } from "./ZeninChrome";

const SAMPLE_ORDERS = [
    {
        title: "ChatGPT Plus + Codex (1 Tháng)",
        code: "Đơn #LECH89241 • Gửi qua Email & Kho đơn",
        price: "234.000đ",
    },
    {
        title: "Claude AI Pro Chính Chủ",
        code: "Đơn #LECH89242 • Kích hoạt trong 14s",
        price: "69.600đ",
    },
    {
        title: "Canva Pro + Figma Pro Trọn Gói",
        code: "Đơn #LECH89243 • Gửi qua Email tự động",
        price: "94.800đ",
    },
];

export default function ZeninHome() {
    const config = useSiteConfig();
    const { products, loading } = useCatalog();
    const categories = useMemo(
        () => Array.from(new Set(products.map((p) => p.category).filter(Boolean))),
        [products]
    );
    const { openProduct, openDeposit, formatPrice, showToast } = useZenin();

    const [activeCat, setActiveCat] = useState<string>(ALL_CATEGORY);
    const [search, setSearch] = useState<string>("");
    const [simIndex, setSimIndex] = useState<number>(0);

    const stageRef = useRef<HTMLDivElement>(null);
    const rigRef = useRef<HTMLDivElement>(null);

    // Live Auto-Delivery simulation cycle
    useEffect(() => {
        const timer = setInterval(() => {
            setSimIndex((prev) => (prev + 1) % SAMPLE_ORDERS.length);
        }, 3800);
        return () => clearInterval(timer);
    }, []);

    // Mouse Parallax 3D stage
    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const stage = stageRef.current;
        const rig = rigRef.current;
        if (!stage || !rig) return;
        const rect = stage.getBoundingClientRect();
        const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const normY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        rig.style.transform = `perspective(1000px) rotateY(${normX * 6}deg) rotateX(${-normY * 6}deg)`;
    };

    const handleMouseLeave = () => {
        if (rigRef.current) {
            rigRef.current.style.transform = "perspective(1000px) rotateY(0deg) rotateX(0deg)";
        }
    };

    const quickOpenByKeyword = (keyword: string) => {
        const kw = keyword.toLowerCase();
        const found = products.find((p) => p.name.toLowerCase().includes(kw));
        if (found) {
            openProduct(found.slug, { name: found.name, image: found.image });
        } else {
            document.getElementById("san-pham")?.scrollIntoView({ behavior: "smooth" });
        }
    };

    const filteredProducts = useMemo(() => {
        const q = search.trim().toLowerCase();
        return products.filter((p) => {
            const matchCat = activeCat === ALL_CATEGORY || p.category === activeCat;
            const matchQ = !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
            return matchCat && matchQ;
        });
    }, [products, activeCat, search]);

    const currentSim = SAMPLE_ORDERS[simIndex];
    const zaloUrl = config.social?.zalo || "/lien-he";

    return (
        <div className="min-h-screen bg-[#070709] text-white">
            <ZeninHeader />

            {/* 1. CRYPTOMUS-STYLE 3D HERO SECTION */}
            <section className="relative min-h-[calc(100vh-72px)] flex flex-col justify-between overflow-hidden pt-10 pb-6 sm:pt-14">
                {/* Subtle Studio Rim Ambient Lighting */}
                <div className="pointer-events-none absolute top-[-10%] right-[5%] w-[520px] h-[520px] rounded-full bg-white/[0.035] blur-[130px]" />
                <div className="pointer-events-none absolute bottom-[10%] left-[-8%] w-[420px] h-[420px] rounded-full bg-zinc-500/[0.04] blur-[120px]" />

                {/* Depth of Field Blurred Background Geometric Shapes */}
                <div className="pointer-events-none absolute top-20 left-[44%] w-14 h-14 rounded-2xl bg-white/[0.05] border border-white/10 blur-[6px] rotate-12 animate-float-b" />
                <div className="pointer-events-none absolute bottom-32 left-[38%] w-16 h-16 rounded-2xl bg-zinc-400/[0.05] border border-white/10 blur-[8px] -rotate-12 animate-float-a" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full my-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
                        {/* Left Column */}
                        <div className="lg:col-span-6 space-y-6 text-left z-10">
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-xs font-medium text-zinc-300">
                                <span className="w-1.5 h-1.5 rounded-full bg-white" />
                                <span>Kho tài khoản AI &amp; dịch vụ số chính hãng</span>
                            </div>

                            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-[56px] leading-[1.08] tracking-[-0.03em] text-white">
                                Hệ sinh thái tài khoản AI &amp; dịch vụ số tối ưu
                            </h1>

                            <p className="text-base sm:text-lg text-zinc-400 max-w-xl leading-relaxed font-normal">
                                Kích hoạt tự động 30 giây. Bảo hành 1 đổi 1 minh bạch, tiết kiệm đến 70% chi phí cho công việc và sáng tạo.
                            </p>

                            <div className="pt-2 flex flex-wrap items-center gap-3.5">
                                <a
                                    href="#san-pham"
                                    className="px-7 py-3.5 rounded-xl bg-white text-[#070709] hover:bg-zinc-200 active:scale-[0.98] transition-all font-semibold text-sm sm:text-base shadow-[0_10px_30px_-10px_rgba(255,255,255,0.35)]"
                                >
                                    Khám phá sản phẩm
                                </a>
                                <button
                                    type="button"
                                    onClick={openDeposit}
                                    className="px-7 py-3.5 rounded-xl bg-[#14151A] hover:bg-[#1C1E26] text-white border border-white/12 hover:border-white/25 active:scale-[0.98] transition-all font-semibold text-sm sm:text-base cursor-pointer"
                                >
                                    Nạp tiền ngay
                                </button>
                            </div>
                        </div>

                        {/* Right Column: Interactive 3D Isometric Metallic Cube & Floating Glass Product Tiles */}
                        <div
                            ref={stageRef}
                            onMouseMove={handleMouseMove}
                            onMouseLeave={handleMouseLeave}
                            className="lg:col-span-6 relative h-[390px] sm:h-[460px] flex items-center justify-center select-none"
                        >
                            <div
                                ref={rigRef}
                                className="relative w-full h-full flex items-center justify-center transition-transform duration-200 ease-out"
                                style={{ transformStyle: "preserve-3d" }}
                            >
                                {/* Centerpiece: Hollow Isometric Metallic Cube */}
                                <div className="relative w-52 h-52 sm:w-64 sm:h-64 flex items-center justify-center animate-float-a">
                                    <svg
                                        className="w-full h-full drop-shadow-[0_35px_55px_rgba(0,0,0,0.95)]"
                                        viewBox="0 0 260 260"
                                        fill="none"
                                    >
                                        <defs>
                                            <linearGradient
                                                id="metalTop"
                                                x1="30"
                                                y1="20"
                                                x2="220"
                                                y2="140"
                                                gradientUnits="userSpaceOnUse"
                                            >
                                                <stop offset="0%" stopColor="#FFFFFF" />
                                                <stop offset="45%" stopColor="#B4B8C5" />
                                                <stop offset="100%" stopColor="#3F424E" />
                                            </linearGradient>
                                            <linearGradient
                                                id="metalLeft"
                                                x1="35"
                                                y1="80"
                                                x2="130"
                                                y2="235"
                                                gradientUnits="userSpaceOnUse"
                                            >
                                                <stop offset="0%" stopColor="#8E93A2" />
                                                <stop offset="60%" stopColor="#272932" />
                                                <stop offset="100%" stopColor="#111216" />
                                            </linearGradient>
                                            <linearGradient
                                                id="metalRight"
                                                x1="225"
                                                y1="80"
                                                x2="130"
                                                y2="235"
                                                gradientUnits="userSpaceOnUse"
                                            >
                                                <stop offset="0%" stopColor="#D4D7E0" />
                                                <stop offset="55%" stopColor="#525665" />
                                                <stop offset="100%" stopColor="#181920" />
                                            </linearGradient>
                                            <linearGradient
                                                id="innerCore"
                                                x1="80"
                                                y1="80"
                                                x2="180"
                                                y2="180"
                                                gradientUnits="userSpaceOnUse"
                                            >
                                                <stop offset="0%" stopColor="#1F2129" />
                                                <stop offset="100%" stopColor="#090A0D" />
                                            </linearGradient>
                                        </defs>
                                        <polygon
                                            points="130,24 224,78 224,184 130,238 36,184 36,78"
                                            fill="url(#innerCore)"
                                            stroke="rgba(255,255,255,0.22)"
                                            strokeWidth="1.5"
                                        />
                                        <polygon
                                            points="130,24 224,78 196,94 130,56 64,94 36,78"
                                            fill="url(#metalTop)"
                                        />
                                        <polygon
                                            points="36,78 64,94 64,168 130,206 130,238 36,184"
                                            fill="url(#metalLeft)"
                                        />
                                        <polygon
                                            points="224,78 196,94 196,168 130,206 130,238 224,184"
                                            fill="url(#metalRight)"
                                        />
                                        <line
                                            x1="130"
                                            y1="56"
                                            x2="130"
                                            y2="132"
                                            stroke="rgba(255,255,255,0.25)"
                                            strokeWidth="2"
                                        />
                                        <line
                                            x1="64"
                                            y1="168"
                                            x2="130"
                                            y2="132"
                                            stroke="rgba(255,255,255,0.16)"
                                            strokeWidth="2"
                                        />
                                        <line
                                            x1="196"
                                            y1="168"
                                            x2="130"
                                            y2="132"
                                            stroke="rgba(255,255,255,0.2)"
                                            strokeWidth="2"
                                        />
                                    </svg>
                                </div>

                                {/* Floating Tile 1: ChatGPT */}
                                <button
                                    type="button"
                                    onClick={() => quickOpenByKeyword("ChatGPT")}
                                    className="absolute bottom-6 left-4 sm:left-10 w-28 h-28 sm:w-32 sm:h-32 rounded-[26px] glass-tile-3d p-4 flex flex-col justify-between text-left -rotate-12 animate-float-b cursor-pointer hover:border-white/40"
                                >
                                    <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-white">
                                        <svg
                                            className="w-6 h-6"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.8"
                                        >
                                            <path d="M12 3a4.5 4.5 0 0 0-4.16 2.8A4.5 4.5 0 0 0 4.5 10.2a4.5 4.5 0 0 0 1.66 6.16A4.5 4.5 0 0 0 10.5 21a4.5 4.5 0 0 0 4.16-2.8 4.5 4.5 0 0 0 3.34-4.4 4.5 4.5 0 0 0-1.66-6.16A4.5 4.5 0 0 0 12 3Z" />
                                            <circle cx="12" cy="12" r="2.5" />
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-xs font-bold text-white tracking-tight">ChatGPT</div>
                                        <div className="text-[11px] text-zinc-400">234.000đ</div>
                                    </div>
                                </button>

                                {/* Floating Tile 2: Claude AI */}
                                <button
                                    type="button"
                                    onClick={() => quickOpenByKeyword("Claude")}
                                    className="absolute bottom-8 right-4 sm:right-10 w-24 h-24 sm:w-28 sm:h-28 rounded-[24px] glass-tile-3d p-3.5 flex flex-col justify-between text-left rotate-12 animate-float-c cursor-pointer hover:border-amber-300/50"
                                    style={{ borderTopColor: "rgba(251, 191, 36, 0.45)" }}
                                >
                                    <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-300">
                                        <svg
                                            className="w-5 h-5"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                        >
                                            <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07" />
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-xs font-bold text-white">Claude AI</div>
                                        <div className="text-[11px] text-amber-300/90">69.600đ</div>
                                    </div>
                                </button>

                                {/* Floating Tile 3: Canva Pro */}
                                <button
                                    type="button"
                                    onClick={() => quickOpenByKeyword("Canva")}
                                    className="absolute top-8 left-10 sm:left-16 w-20 h-20 sm:w-24 sm:h-24 rounded-2xl glass-tile-3d p-3 flex flex-col justify-between text-left -rotate-6 animate-float-c cursor-pointer"
                                >
                                    <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center font-display font-extrabold text-sm text-white">
                                        Ca
                                    </div>
                                    <div>
                                        <div className="text-[11px] font-bold text-white">Canva Pro</div>
                                        <div className="text-[10px] text-zinc-400">94.800đ</div>
                                    </div>
                                </button>

                                {/* Floating Tile 4: CapCut */}
                                <button
                                    type="button"
                                    onClick={() => quickOpenByKeyword("CapCut")}
                                    className="absolute top-1/2 -translate-y-1/2 right-2 sm:right-4 w-20 h-20 sm:w-24 sm:h-24 rounded-2xl glass-tile-3d p-3 flex flex-col justify-between text-left rotate-6 animate-float-a cursor-pointer"
                                >
                                    <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white">
                                        <svg
                                            className="w-4 h-4"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2.2"
                                        >
                                            <path d="M4 7l16 10M20 7L4 17" />
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-[11px] font-bold text-white">CapCut</div>
                                        <div className="text-[10px] text-zinc-400">103.500đ</div>
                                    </div>
                                </button>

                                {/* Floating Tile 5: Netflix 4K */}
                                <button
                                    type="button"
                                    onClick={() => quickOpenByKeyword("Netflix")}
                                    className="absolute top-6 right-12 sm:right-20 w-16 h-16 sm:w-20 sm:h-20 rounded-2xl glass-tile-3d p-2.5 flex flex-col justify-between text-left rotate-12 animate-float-b opacity-90 cursor-pointer"
                                >
                                    <span className="font-display font-extrabold text-sm text-red-500">N</span>
                                    <span className="text-[10px] font-semibold text-zinc-300">Netflix 4K</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2. INFINITE SMOOTH MARQUEE BAR */}
                <div className="w-full border-t border-white/[0.06] bg-white/[0.015] py-4 mt-8 overflow-hidden">
                    <div className="marquee-track flex items-center gap-12 sm:gap-16 text-zinc-400 text-sm font-medium">
                        {[0, 1].map((dup) => (
                            <div key={dup} className="flex items-center gap-12 sm:gap-16">
                                <div className="flex items-center gap-2.5">
                                    <span className="text-white font-display font-bold">18.521+</span>
                                    <span>Thành viên tin dùng</span>
                                </div>
                                <span className="text-zinc-700">•</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-amber-400">★ 4.9/5</span>
                                    <span>Đánh giá thực tế (3.2k+)</span>
                                </div>
                                <span className="text-zinc-700">•</span>
                                <div className="flex items-center gap-2">
                                    <svg
                                        className="w-4 h-4 text-white"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        viewBox="0 0 24 24"
                                    >
                                        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                                    </svg>
                                    <span>Kích hoạt tự động 30 giây</span>
                                </div>
                                <span className="text-zinc-700">•</span>
                                <div className="flex items-center gap-2">
                                    <svg
                                        className="w-4 h-4 text-white"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        viewBox="0 0 24 24"
                                    >
                                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                    </svg>
                                    <span>Bảo hành 1 đổi 1 trọn gói</span>
                                </div>
                                <span className="text-zinc-700">•</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-white font-semibold">VietQR • PayPal • USDT</span>
                                    <span>Nạp tự động 24/7</span>
                                </div>
                                <span className="text-zinc-700">•</span>
                                <div>Bảo mật SSL 256-bit</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 3. FEATURE SPLIT SHOWCASE */}
            <section className="py-20 sm:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24 sm:space-y-32">
                {/* Split 1: Live Auto-Delivery Dashboard Simulation */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                    <div className="lg:col-span-6 order-2 lg:order-1">
                        <div className="relative rounded-3xl crypto-card p-6 sm:p-8 overflow-hidden">
                            <div className="flex items-center justify-between pb-5 border-b border-white/[0.07]">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center">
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
                                    <div>
                                        <div className="text-sm font-display font-bold text-white">
                                            Lechshop Auto-Delivery
                                        </div>
                                        <div className="text-xs text-zinc-500">Hệ thống cấp phát tài khoản tức thì</div>
                                    </div>
                                </div>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                                    <span>Đã giao tài khoản</span>
                                </span>
                            </div>

                            <div className="py-6 grid grid-cols-2 gap-4">
                                <div className="p-4 rounded-2xl bg-white/[0.025] border border-white/[0.06]">
                                    <div className="text-xs text-zinc-500 mb-1">Tốc độ xử lý trung bình</div>
                                    <div className="font-display font-bold text-2xl text-white">12.4 giây</div>
                                    <div className="text-[11px] text-emerald-400 mt-1">↑ Nhanh hơn 98% thị trường</div>
                                </div>
                                <div className="p-4 rounded-2xl bg-white/[0.025] border border-white/[0.06]">
                                    <div className="text-xs text-zinc-500 mb-1">Tỷ lệ tự động thành công</div>
                                    <div className="font-display font-bold text-2xl text-white">99.94%</div>
                                    <div className="text-[11px] text-zinc-400 mt-1">Hoạt động 24/7 kể cả lễ Tết</div>
                                </div>
                            </div>

                            <div className="p-4 rounded-2xl bg-[#0A0B0E] border border-white/10 flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-10 h-10 rounded-xl bg-white text-[#070709] font-display font-bold text-xs flex items-center justify-center shrink-0">
                                        AI
                                    </div>
                                    <div className="min-w-0">
                                        <div className="text-sm font-semibold text-white truncate">
                                            {currentSim.title}
                                        </div>
                                        <div className="text-xs text-zinc-500 font-mono truncate">
                                            {currentSim.code}
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right shrink-0">
                                    <div className="text-sm font-bold text-white">{currentSim.price}</div>
                                    <div className="text-[11px] text-emerald-400">Hoàn tất</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-6 order-1 lg:order-2 space-y-5">
                        <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-[42px] leading-[1.12] tracking-tight text-white">
                            Kích hoạt tài khoản tự động 24/7
                        </h2>
                        <p className="text-base sm:text-lg text-zinc-400 leading-relaxed">
                            Không cần nhắn tin chờ Admin duyệt tay. Ngay khi thanh toán hoàn tất, hệ thống tự động xuất thông tin tài khoản và kích hoạt gói chính chủ trong chưa đầy 30 giây.
                        </p>
                        <div className="pt-2 flex flex-wrap items-center gap-3">
                            <a
                                href="#san-pham"
                                className="px-6 py-3 rounded-xl bg-white text-[#070709] hover:bg-zinc-200 font-semibold text-sm transition-all"
                            >
                                Thử ngay
                            </a>
                            <a
                                href="#dac-quyen"
                                className="px-6 py-3 rounded-xl bg-[#14151A] hover:bg-[#1C1E26] text-white border border-white/12 font-semibold text-sm transition-all"
                            >
                                Tìm hiểu thêm
                            </a>
                        </div>
                    </div>
                </div>

                {/* Split 2: Multi-Gateway Touchless Payments */}
                <div id="thanh-toan" className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                    <div className="lg:col-span-6 space-y-5">
                        <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-[42px] leading-[1.12] tracking-tight text-white">
                            Thanh toán đa cổng không chạm
                        </h2>
                        <p className="text-base sm:text-lg text-zinc-400 leading-relaxed">
                            Hỗ trợ nạp tự động qua chuyển khoản ngân hàng{" "}
                            <span className="text-white font-medium">BIDV VietQR</span>, cổng quốc tế{" "}
                            <span className="text-white font-medium">PayPal</span> và tiền mã hóa{" "}
                            <span className="text-white font-medium">USDT (TRC20 / BEP20)</span>. Tự động cộng số dư và thưởng thêm lên đến 4%.
                        </p>
                        <div className="pt-2 flex flex-wrap items-center gap-3">
                            <button
                                type="button"
                                onClick={openDeposit}
                                className="px-6 py-3 rounded-xl bg-white text-[#070709] hover:bg-zinc-200 font-semibold text-sm transition-all cursor-pointer"
                            >
                                Nạp tiền ngay
                            </button>
                            <button
                                type="button"
                                onClick={openDeposit}
                                className="px-6 py-3 rounded-xl bg-[#14151A] hover:bg-[#1C1E26] text-white border border-white/12 font-semibold text-sm transition-all cursor-pointer"
                            >
                                Xem tỷ giá USDT
                            </button>
                        </div>
                    </div>

                    <div className="lg:col-span-6">
                        <div className="relative h-[320px] sm:h-[360px] flex items-center justify-center">
                            <div
                                onClick={openDeposit}
                                className="absolute left-2 sm:left-6 top-6 w-64 sm:w-72 rounded-2xl glass-tile-3d p-5 -rotate-3 hover:rotate-0 hover:scale-[1.03] transition-all duration-300 cursor-pointer z-10"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <span className="px-2.5 py-1 rounded-lg bg-white/10 text-xs font-bold text-white">
                                        BIDV VietQR
                                    </span>
                                    <span className="text-xs text-emerald-400 font-medium">● Tự động 5s</span>
                                </div>
                                <div className="text-xs text-zinc-400">Ngân hàng nội địa</div>
                                <div className="font-display font-bold text-lg text-white mt-0.5">
                                    Miễn phí giao dịch 0%
                                </div>
                                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-zinc-400">
                                    <span>Thưởng mốc nạp</span>
                                    <span className="text-white font-semibold">+1% đến +4%</span>
                                </div>
                            </div>

                            <div
                                onClick={openDeposit}
                                className="absolute right-2 sm:right-6 bottom-6 w-64 sm:w-72 rounded-2xl glass-tile-3d p-5 rotate-3 hover:rotate-0 hover:scale-[1.03] transition-all duration-300 cursor-pointer z-20"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-xs font-bold text-emerald-300">
                                        USDT TRC20 / BEP20
                                    </span>
                                    <span className="text-xs text-zinc-400">1$ ≈ 26.000đ</span>
                                </div>
                                <div className="text-xs text-zinc-400">Cổng thanh toán Crypto</div>
                                <div className="font-display font-bold text-lg text-white mt-0.5">
                                    Xác nhận Blockchain
                                </div>
                                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-zinc-400">
                                    <span>Hỗ trợ PayPal USD</span>
                                    <span className="text-white font-semibold">1$ ≈ 26.075đ</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 4. PRODUCT CATALOG */}
            <section
                id="san-pham"
                className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-white/[0.06]"
            >
                <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
                    <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-white">
                        Danh mục sản phẩm chính hãng
                    </h2>
                    <p className="text-sm sm:text-base text-zinc-400">
                        Tài khoản nâng cấp trực tiếp, bảo hành 1 đổi 1 suốt thời gian sử dụng
                    </p>
                </div>

                {/* Filter Tabs & Live Search */}
                <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8">
                    <div className="flex flex-wrap items-center gap-2">
                        {[ALL_CATEGORY, ...categories].map((cat) => {
                            const active = activeCat === cat;
                            return (
                                <button
                                    key={cat}
                                    type="button"
                                    onClick={() => setActiveCat(cat)}
                                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm transition-all cursor-pointer ${
                                        active
                                            ? "font-semibold bg-white text-[#070709]"
                                            : "font-medium bg-[#111216] text-zinc-400 hover:text-white border border-white/[0.08]"
                                    }`}
                                >
                                    {cat === ALL_CATEGORY ? `Tất cả (${products.length})` : cat}
                                </button>
                            );
                        })}
                    </div>

                    <div className="relative w-full md:w-72">
                        <svg
                            className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            viewBox="0 0 24 24"
                        >
                            <circle cx="11" cy="11" r="8" />
                            <path d="M21 21l-4.35-4.35" />
                        </svg>
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Tìm ChatGPT, Claude, Canva..."
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#111216] border border-white/[0.08] focus:border-white/30 focus:outline-none text-sm text-white placeholder-zinc-500 transition-colors"
                        />
                    </div>
                </div>

                {/* 5-Column Responsive Grid */}
                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {Array.from({ length: 5 }).map((_, i) => (
                            <div
                                key={i}
                                className="h-64 rounded-2xl bg-[#111216] border border-white/[0.06] animate-pulse"
                            />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {filteredProducts.map((p: ZProduct, idx: number) => {
                            const isHot = idx === 0;
                            const shortCode = p.name
                                .split(/\s+/)
                                .slice(0, 2)
                                .map((w) => w[0]?.toUpperCase() || "")
                                .join("");
                            return (
                                <div
                                    key={p.id}
                                    className={`${
                                        isHot ? "crypto-card-hot" : "crypto-card"
                                    } relative rounded-2xl p-5 flex flex-col justify-between`}
                                >
                                    {isHot && (
                                        <span className="absolute -top-2.5 right-4 px-2.5 py-0.5 rounded-full bg-amber-500 text-[#070709] font-display font-extrabold text-[10px] tracking-wider uppercase shadow">
                                            🔥 HOT
                                        </span>
                                    )}
                                    <div>
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="w-11 h-11 rounded-xl bg-white/[0.06] border border-white/12 flex items-center justify-center font-display font-bold text-sm text-white overflow-hidden">
                                                {shortCode || "AI"}
                                            </div>
                                            <span className="text-[11px] text-zinc-500">
                                                {p.soldCount || 120} đã bán
                                            </span>
                                        </div>
                                        <h3 className="font-display font-bold text-base text-white leading-snug line-clamp-2 min-h-[44px]">
                                            {p.name}
                                        </h3>
                                        <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-emerald-400">
                                            <span>✓</span>
                                            <span>Bảo hành 1 đổi 1</span>
                                        </div>
                                    </div>

                                    <div className="pt-5 mt-4 border-t border-white/[0.06]">
                                        <div className="text-[11px] text-zinc-500">Giá ưu đãi</div>
                                        <div className="font-display font-extrabold text-xl text-white mt-0.5 mb-3.5">
                                            {formatPrice(p.price)}
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => openProduct(p.slug, { name: p.name, image: p.image })}
                                            className={`w-full py-2.5 rounded-xl text-xs transition-all cursor-pointer ${
                                                isHot
                                                    ? "bg-white text-[#070709] hover:bg-zinc-200 font-bold"
                                                    : "bg-white/[0.07] hover:bg-white text-white hover:text-[#070709] font-semibold"
                                            }`}
                                        >
                                            Chọn gói &amp; Mua ngay
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* 5. 4-COLUMN BENTO FEATURE GRID */}
            <section id="dac-quyen" className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-2xl mx-auto mb-12">
                    <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-white">
                        Đặc quyền &amp; Công cụ Lechshop
                    </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {[
                        {
                            title: "Bảo hành 1 đổi 1",
                            desc: "Cam kết ổn định xuyên suốt thời hạn đăng ký. Lỗi phát sinh được cấp mới ngay lập tức.",
                            action: () => document.getElementById("san-pham")?.scrollIntoView({ behavior: "smooth" }),
                            icon: (
                                <svg
                                    className="w-7 h-7"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    viewBox="0 0 24 24"
                                >
                                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                    <path d="M9 12l2 2 4-4" />
                                </svg>
                            ),
                        },
                        {
                            title: "Giao hàng 30 giây",
                            desc: "Hệ thống đối soát tự động xuất tài khoản trong vòng 30 giây bất kể ban đêm hay cuối tuần.",
                            action: () => document.getElementById("san-pham")?.scrollIntoView({ behavior: "smooth" }),
                            icon: (
                                <svg
                                    className="w-7 h-7"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    viewBox="0 0 24 24"
                                >
                                    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                                </svg>
                            ),
                        },
                        {
                            title: "Nạp đa cổng 24/7",
                            desc: "Hỗ trợ BIDV VietQR, PayPal quốc tế và Crypto USDT tự động cộng số dư kèm thưởng mốc nạp.",
                            action: openDeposit,
                            icon: (
                                <svg
                                    className="w-7 h-7"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    viewBox="0 0 24 24"
                                >
                                    <rect x="2" y="5" width="20" height="14" rx="3" />
                                    <path d="M2 10h20" />
                                </svg>
                            ),
                        },
                        {
                            title: "Ưu đãi sinh viên",
                            desc: "Đăng ký bằng email sinh viên (.edu.vn) để nhận ngay mã giảm giá đặc quyền cho đơn đầu tiên.",
                            action: () => showToast("Nhập mã LECHEDU khi thanh toán để giảm thêm 10%!"),
                            icon: (
                                <svg
                                    className="w-7 h-7"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    viewBox="0 0 24 24"
                                >
                                    <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                                    <path d="M6 12v5c3 3 9 3 12 0v-5" />
                                </svg>
                            ),
                        },
                    ].map((card) => (
                        <div
                            key={card.title}
                            className="crypto-card rounded-3xl p-6 flex flex-col justify-between min-h-[290px] group"
                        >
                            <div>
                                <div className="w-14 h-14 rounded-2xl glass-tile-3d flex items-center justify-center mb-6 text-white">
                                    {card.icon}
                                </div>
                                <h3 className="font-display font-bold text-xl text-white mb-2.5">{card.title}</h3>
                                <p className="text-sm text-zinc-400 leading-relaxed">{card.desc}</p>
                            </div>
                            <div className="pt-6 flex justify-end">
                                <button
                                    type="button"
                                    onClick={card.action}
                                    className="w-10 h-10 rounded-full bg-white text-[#070709] flex items-center justify-center group-hover:scale-110 transition-transform cursor-pointer"
                                >
                                    <svg
                                        className="w-4 h-4"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2.4"
                                        viewBox="0 0 24 24"
                                    >
                                        <path d="M7 17L17 7M7 7h10v10" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* 6. COMMUNITY BANNER */}
            <section className="py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="rounded-3xl bg-[#111216] border border-white/[0.08] px-6 py-8 sm:px-12 sm:py-10 flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="text-center sm:text-left">
                        <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight">
                            Tham gia cộng đồng Lechshop
                        </h3>
                        <p className="text-sm text-zinc-400 mt-1">
                            Nhận thông báo khuyến mãi, mẹo dùng AI và hỗ trợ kỹ thuật 1:1
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => showToast("Đang mở kênh Telegram @lechshop_official")}
                            className="w-12 h-12 rounded-2xl bg-white text-[#070709] hover:bg-zinc-200 flex items-center justify-center transition-all cursor-pointer"
                            title="Telegram"
                        >
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                            </svg>
                        </button>
                        <a
                            href={zaloUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 h-12 rounded-2xl bg-white text-[#070709] hover:bg-zinc-200 font-display font-extrabold text-sm flex items-center justify-center transition-all"
                        >
                            Zalo
                        </a>
                        <button
                            type="button"
                            onClick={() => showToast("Đang mở Discord Lechshop AI Community")}
                            className="w-12 h-12 rounded-2xl bg-white text-[#070709] hover:bg-zinc-200 flex items-center justify-center transition-all cursor-pointer"
                            title="Discord"
                        >
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028z" />
                            </svg>
                        </button>
                    </div>
                </div>
            </section>

            <ZeninFooter />
        </div>
    );
}
