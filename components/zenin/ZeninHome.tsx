"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ALL_CATEGORY, SOCIAL_CATEGORY, useCatalog, ZProduct } from "./data";
import { useZenin } from "./ui";
import { WingMark } from "./ZeninChrome";

/* -------------------------------------------------------------------------- */
/*  Static marketing copy (design content, not backend data)                  */
/* -------------------------------------------------------------------------- */

const advantageSlides = [
    {
        indicator: "01 / 03 · Nhóm AI & Sáng tạo",
        left: { tag: "CAM KẾT BẢO HÀNH", title: "ChatGPT Plus & Claude AI Pro", badge: "AI PRO", stat: "1 Đổi 1", match: /chatgpt/i, desc: "Sử dụng ổn định xuyên suốt thời hạn đăng ký. Lỗi đăng nhập hoặc mất gói được đổi mới ngay lập tức." },
        right: { tag: "TỐC ĐỘ XỬ LÝ", title: "Canva Pro & Gemini Pro", stat: "30 Giây", match: /canva|gemini/i, desc: "Hệ thống đối soát VietQR tự động kích hoạt tài khoản chỉ trong ít phút kể cả ban đêm hay cuối tuần." },
    },
    {
        indicator: "02 / 03 · Video AI & Giải trí 4K",
        left: { tag: "CÔNG NGHỆ MỚI NHẤT", title: "Google Veo 3 & Super Grok", badge: "VEO 3", stat: "Tiết Kiệm 75%", match: /veo|grok/i, desc: "Tạo video AI điện ảnh sắc nét với chi phí tối ưu nhất thị trường." },
        right: { tag: "CHẤT LƯỢNG CAO", title: "YouTube Premium & Netflix 4K", stat: "4K HDR", match: /youtube|netflix/i, desc: "Trải nghiệm giải trí không quảng cáo trên mọi thiết bị TV, điện thoại và máy tính bảng." },
    },
    {
        indicator: "03 / 03 · Tăng Trưởng Mạng Xã Hội",
        left: { tag: "AN TOÀN TUYỆT ĐỐI", title: "Dịch Vụ TikTok & YouTube", badge: "SOCIAL", stat: "Không Pass", match: /tiktok/i, desc: "Chỉ cần đường dẫn công khai, tuyệt đối không yêu cầu mật khẩu hay quyền quản trị tài khoản." },
        right: { tag: "ĐA NỀN TẢNG", title: "Facebook, Instagram & Twitter (X)", stat: "24/7 Live", match: /facebook/i, desc: "Tăng tương tác tự nhiên giúp xây dựng thương hiệu cá nhân và kênh bán hàng uy tín." },
    },
];

const reviewPages = [
    [
        { brand: "Studio Sáng Tạo", icon: "⚡", quote: "\"Combo Canva Pro và CapCut Pro tại LECHSHOP giúp team thiết kế của mình tiết kiệm hàng triệu đồng mỗi năm. Giao tài khoản cực nhanh.\"", name: "Minh Quân", role: "Creative Director, Pixel Studio" },
        { brand: "Agency Marketing", icon: "✦", quote: "\"Quy trình thanh toán VietQR liền mạch và đội ngũ hỗ trợ tận tâm biến LECHSHOP thành lựa chọn số 1 của chúng tôi cho tài khoản AI.\"", name: "Thảo Vy", role: "Co-Founder, Nova Digital" },
        { brand: "Team Dev AI", icon: "◈", quote: "\"Mua ChatGPT Plus và Claude AI Pro tại đây dùng mượt mà, bảo hành 1 đổi 1 rõ ràng nên anh em lập trình rất yên tâm.\"", name: "Hoàng Nam", role: "Tech Lead, CloudLab" },
    ],
    [
        { brand: "E-Commerce Shop", icon: "❖", quote: "\"Dịch vụ tăng tương tác TikTok và YouTube lên tự nhiên, giúp kênh bán hàng của mình tăng trưởng đơn đều đặn mỗi tuần.\"", name: "Khánh Linh", role: "Founder, Linh Decor" },
        { brand: "Content Creator", icon: "✦", quote: "\"Google Veo 3 Pro và YouTube Premium hoạt động ổn định, không bao giờ bị gián đoạn giữa chừng. Rất đáng tiền!\"", name: "Đức Anh", role: "Video Producer" },
        { brand: "IELTS Academy", icon: "⚡", quote: "\"Đăng ký gói Duolingo Super và Grammarly Premium cho học viên với mức giá cực kỳ ưu đãi, hỗ trợ kích hoạt chưa tới 1 phút.\"", name: "Ngọc Mai", role: "Academic Manager" },
    ],
];

const pillarFeatures = [
    { label: "bảo hành 1 đổi 1", title: ["Bảo Hành", "1 Đổi 1"], metric: "100% Hoàn Tiền", desc: "Bảo hành 1 đổi 1 suốt thời hạn gói đăng ký. Nếu phát sinh bất kỳ lỗi kỹ thuật nào, hệ thống cấp tài khoản mới ngay lập tức.", led: "bg-cyan-300 shadow-[0_0_24px_#22D3EE,0_0_54px_rgba(34,211,238,0.85)]" },
    { label: "giao hàng tự động", title: ["Giao Hàng", "Tự Động"], metric: "1 - 5 Phút", desc: "Hệ thống đối soát VietQR hoạt động 24/7, tự động xác nhận thanh toán và gửi thông tin đăng nhập về Email & Zalo tức thì.", led: "bg-emerald-300 shadow-[0_0_24px_#34D399,0_0_54px_rgba(52,211,153,0.85)]" },
    { label: "bảo mật chính chủ", title: ["Bảo Mật", "Chính Chủ"], metric: "An Toàn 100%", desc: "Tài khoản bản quyền chính hãng, nâng cấp trực tiếp hoặc cấp profile riêng có mã PIN bảo mật. Không yêu cầu mật khẩu MXH.", led: "bg-sky-300 shadow-[0_0_24px_#38BDF8,0_0_54px_rgba(56,189,248,0.85)]" },
    { label: "hỗ trợ 24/7", title: ["Hỗ Trợ", "Tận Tâm 24/7"], metric: "Hotline & Zalo", desc: "Đội ngũ kỹ thuật viên luôn sẵn sàng đồng hành giải đáp, cài đặt và xử lý yêu cầu qua Zalo và Messenger.", led: "bg-lime-300 shadow-[0_0_24px_#A3E635,0_0_54px_rgba(163,230,53,0.85)]" },
];

export default function ZeninHome() {
    const router = useRouter();
    const { openProduct } = useZenin();
    const { products, loading } = useCatalog();

    const [preloaderDone, setPreloaderDone] = useState(false);
    const [advIdx, setAdvIdx] = useState(0);
    const [reviewIdx, setReviewIdx] = useState(0);
    const [pillarIdx, setPillarIdx] = useState(0);
    const [activeCategory, setActiveCategory] = useState(ALL_CATEGORY);
    const [query, setQuery] = useState("");
    const rootRef = useRef<HTMLDivElement>(null);

    /* preloader */
    useEffect(() => {
        const t = setTimeout(() => setPreloaderDone(true), 1600);
        return () => clearTimeout(t);
    }, []);

    /* scroll reveal */
    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;
        const obs = new IntersectionObserver(
            (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("visible")),
            { threshold: 0.1 }
        );
        root.querySelectorAll(".reveal").forEach((el) => obs.observe(el));
        return () => obs.disconnect();
    }, []);

    /* derived catalog data */
    const categories = useMemo(() => {
        const set: string[] = [];
        products.forEach((p) => {
            if (p.category !== SOCIAL_CATEGORY && !set.includes(p.category)) set.push(p.category);
        });
        const list = [ALL_CATEGORY, ...set];
        if (products.some((p) => p.category === SOCIAL_CATEGORY)) list.push(SOCIAL_CATEGORY);
        return list;
    }, [products]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return products.filter((p) => {
            const okCat = activeCategory === ALL_CATEGORY || p.category === activeCategory;
            const okQ = !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
            return okCat && okQ;
        });
    }, [products, activeCategory, query]);

    const featured: ZProduct | undefined = useMemo(() => {
        const premium = products.filter((p) => p.kind === "premium" && p.price > 0);
        if (premium.length === 0) return undefined;
        return premium.reduce((a, b) => (b.soldCount > a.soldCount ? b : a));
    }, [products]);

    const premiumTotal = products.length;

    const openItem = (p?: ZProduct) => {
        if (!p) {
            document.getElementById("cua-hang")?.scrollIntoView({ behavior: "smooth" });
            return;
        }
        if (p.kind === "social") router.push(`/san-pham/${p.slug}`);
        else openProduct(p.slug, { name: p.name, image: p.image });
    };

    const findProduct = (re: RegExp) => products.find((p) => re.test(p.name) || re.test(p.slug));

    const adv = advantageSlides[advIdx];
    const pillar = pillarFeatures[pillarIdx];

    return (
        <div ref={rootRef} className="antialiased">
            {/* ==================== 0. PRELOADER ==================== */}
            <div className={`zenin-preloader ${preloaderDone ? "done" : ""}`} aria-label="Đang tải LECHSHOP">
                <div className="flex items-center gap-3.5">
                    <WingMark id="pl" className="w-12 h-12 zenin-preloader-mark drop-shadow-[0_0_24px_rgba(103,232,249,0.5)]" />
                    <span className="zenin-preloader-word font-sans font-bold text-2xl sm:text-3xl tracking-[0.14em] text-white">LECHSHOP</span>
                </div>
                <button onClick={() => setPreloaderDone(true)} className="mt-8 text-[11px] font-mono uppercase tracking-[0.2em] text-slate-500 hover:text-cyan-300 transition">
                    Bỏ qua intro →
                </button>
            </div>

            {/* ==================== 1. HERO ==================== */}
            <section id="trang-chu" className="relative -mt-20 sm:-mt-24 pt-20 sm:pt-24 min-h-screen flex flex-col justify-between hero-top-aurora overflow-hidden">
                <div className="relative flex-1 flex flex-col items-center justify-center max-w-7xl w-full mx-auto px-4 sm:px-8 pt-4 pb-12">
                    <div className="relative z-20 mb-2 inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.05] border border-white/10 text-[11px] font-medium tracking-wider uppercase text-cyan-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 animate-pulse" />
                        Kho Tài Khoản AI &amp; Dịch Vụ Số Chính Hãng
                    </div>

                    <h1 className="relative z-10 serif-giant-title text-[19vw] sm:text-[148px] lg:text-[215px] leading-[0.88] font-normal text-center select-none pointer-events-none">
                        Amplified
                    </h1>

                    <div className="relative z-20 -mt-12 sm:-mt-24 lg:-mt-32 flex flex-col items-center">
                        <div className="core-cylinder-float relative w-52 h-60 sm:w-64 sm:h-72 lg:w-72 lg:h-80 flex items-center justify-center">
                            <div className="absolute -inset-6 rounded-full bg-cyan-400/20 blur-3xl pointer-events-none" />
                            <svg className="w-full h-full drop-shadow-[0_32px_50px_rgba(0,0,0,0.95)]" viewBox="0 0 320 350" fill="none">
                                <defs>
                                    <linearGradient id="cylBody" x1="40" y1="80" x2="280" y2="300" gradientUnits="userSpaceOnUse">
                                        <stop offset="0%" stopColor="#1E293B" />
                                        <stop offset="22%" stopColor="#090D14" />
                                        <stop offset="52%" stopColor="#162032" />
                                        <stop offset="82%" stopColor="#05070B" />
                                        <stop offset="100%" stopColor="#1E293B" />
                                    </linearGradient>
                                    <radialGradient id="topCap" cx="50%" cy="45%" r="55%">
                                        <stop offset="0%" stopColor="#1E293B" />
                                        <stop offset="70%" stopColor="#070A10" />
                                        <stop offset="100%" stopColor="#020408" />
                                    </radialGradient>
                                    <linearGradient id="haloCyan" x1="45" y1="45" x2="275" y2="115" gradientUnits="userSpaceOnUse">
                                        <stop offset="0%" stopColor="#CFFAFE" />
                                        <stop offset="35%" stopColor="#67E8F9" />
                                        <stop offset="70%" stopColor="#22D3EE" />
                                        <stop offset="100%" stopColor="#E0F2FE" />
                                    </linearGradient>
                                    <filter id="cyanBloom" x="-25%" y="-25%" width="150%" height="150%">
                                        <feGaussianBlur stdDeviation="6" result="blur" />
                                        <feMerge>
                                            <feMergeNode in="blur" />
                                            <feMergeNode in="SourceGraphic" />
                                        </feMerge>
                                    </filter>
                                </defs>
                                <path d="M48 84V268C48 296 98 318 160 318C222 318 272 296 272 268V84H48Z" fill="url(#cylBody)" />
                                <rect x="86" y="102" width="16" height="196" rx="8" fill="white" fillOpacity="0.04" />
                                <rect x="224" y="102" width="6" height="196" rx="3" fill="#67E8F9" fillOpacity="0.08" />
                                <ellipse cx="160" cy="84" rx="112" ry="38" stroke="url(#haloCyan)" strokeWidth="5.5" filter="url(#cyanBloom)" />
                                <ellipse cx="160" cy="84" rx="106" ry="34" fill="url(#topCap)" />
                                <ellipse cx="160" cy="84" rx="84" ry="25" stroke="#67E8F9" strokeOpacity="0.22" strokeWidth="1" />
                                <text x="160" y="89" textAnchor="middle" fill="#67E8F9" fillOpacity="0.65" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700" fontSize="11" letterSpacing="4">LECH</text>
                            </svg>

                            {/* Hotspot */}
                            <button
                                onClick={() => openItem(featured)}
                                aria-label="Xem gói nổi bật"
                                className="hotspot-ring absolute bottom-14 sm:bottom-16 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white/20 backdrop-blur-md border border-white/80 flex items-center justify-center cursor-pointer group"
                            >
                                <span className="w-2.5 h-2.5 rounded-full bg-white group-hover:bg-cyan-300 transition" />
                            </button>

                            {/* Callout (desktop) */}
                            {featured && (
                                <div className="hidden md:flex items-center absolute bottom-6 left-[54%] z-30">
                                    <svg className="w-24 h-16 -mr-1 text-white/65 shrink-0" viewBox="0 0 96 64" fill="none">
                                        <path d="M2 10 V52 H92" stroke="currentColor" strokeWidth="1.3" strokeDasharray="4 4" />
                                    </svg>
                                    <div onClick={() => openItem(featured)} className="zenin-glass rounded-2xl p-3.5 w-72 flex items-center gap-3.5 cursor-pointer hover:border-cyan-300/60 transition group">
                                        <div className="w-14 h-14 rounded-xl bg-void-950/90 border border-cyan-400/30 overflow-hidden shrink-0">
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img src={featured.image} alt={featured.name} className="w-full h-full object-cover" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="font-mono text-lg font-bold text-white">{featured.priceText}</span>
                                                <span className="w-6 h-6 rounded-full border border-white/25 flex items-center justify-center text-xs text-white group-hover:bg-white group-hover:text-void-950 transition">↗</span>
                                            </div>
                                            <p className="text-[11px] text-slate-300 leading-snug mt-1 line-clamp-2">{featured.name} · {featured.desc}</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Callout (mobile) */}
                    {featured && (
                        <div onClick={() => openItem(featured)} className="md:hidden relative z-30 mt-3 zenin-glass rounded-2xl p-3.5 w-full max-w-sm flex items-center justify-between gap-3 cursor-pointer">
                            <div className="min-w-0">
                                <div className="font-mono text-base font-bold text-white">
                                    {featured.priceText} <span className="text-xs font-normal text-cyan-300">· {featured.name}</span>
                                </div>
                                <p className="text-[11px] text-slate-300 mt-0.5">Kích hoạt tự động · Bảo hành 1 đổi 1</p>
                            </div>
                            <span className="w-8 h-8 rounded-full bg-white text-void-950 flex items-center justify-center text-xs font-bold shrink-0">↗</span>
                        </div>
                    )}

                    {/* Social proof */}
                    <div className="relative z-30 w-full flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mt-8 sm:mt-4">
                        <div className="flex items-center gap-3.5">
                            <div className="flex -space-x-2.5">
                                <div className="w-9 h-9 rounded-full border-2 border-void-950 bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-[11px] font-bold text-white">HN</div>
                                <div className="w-9 h-9 rounded-full border-2 border-void-950 bg-gradient-to-br from-emerald-400 to-teal-700 flex items-center justify-center text-[11px] font-bold text-white">MQ</div>
                                <div className="w-9 h-9 rounded-full border-2 border-void-950 bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center text-[11px] font-bold text-white">TV</div>
                            </div>
                            <div>
                                <div className="text-amber-400 text-xs tracking-wider">★★★★★</div>
                                <div className="text-xs text-slate-300 font-medium mt-0.5">Hàng nghìn khách hàng tin dùng</div>
                            </div>
                        </div>
                        <a href="#cua-hang" className="text-xs font-mono uppercase tracking-widest text-slate-400 hover:text-cyan-300 transition">
                            Khám phá {premiumTotal > 0 ? `${premiumTotal}+` : "nhiều"} dịch vụ ↓
                        </a>
                    </div>
                </div>

                {/* Waves */}
                <svg className="absolute bottom-0 inset-x-0 w-full h-36 sm:h-48 pointer-events-none z-10" viewBox="0 0 1440 220" preserveAspectRatio="none" fill="none">
                    <defs>
                        <linearGradient id="waveRidge1" x1="0" y1="0" x2="1440" y2="220" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#05070A" />
                            <stop offset="35%" stopColor="#111927" />
                            <stop offset="50%" stopColor="#1E293B" />
                            <stop offset="68%" stopColor="#0D131F" />
                            <stop offset="100%" stopColor="#05070A" />
                        </linearGradient>
                        <linearGradient id="waveEdgeGlow" x1="200" y1="90" x2="1240" y2="120" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#67E8F9" stopOpacity="0" />
                            <stop offset="50%" stopColor="#67E8F9" stopOpacity="0.35" />
                            <stop offset="100%" stopColor="#67E8F9" stopOpacity="0" />
                        </linearGradient>
                    </defs>
                    <path d="M0 155C180 115 310 175 490 120C640 74 790 82 950 125C1130 172 1280 105 1440 135V220H0V155Z" fill="url(#waveRidge1)" />
                    <path d="M0 155C180 115 310 175 490 120C640 74 790 82 950 125C1130 172 1280 105 1440 135" stroke="url(#waveEdgeGlow)" strokeWidth="1.5" />
                    <path d="M0 185C240 145 430 205 690 162C940 122 1190 188 1440 158V220H0V185Z" fill="#05070A" fillOpacity="0.92" />
                </svg>
            </section>

            {/* ==================== 2. ĐẶC QUYỀN ==================== */}
            <section id="dac-quyen" className="py-24 sm:py-32 relative">
                <div className="max-w-7xl mx-auto px-5 sm:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12 reveal">
                        <div className="lg:col-span-7">
                            <h2 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-normal leading-[1.08] tracking-tight text-white">
                                Đặc Quyền Khác Biệt<br />Chỉ Có Tại LECHSHOP.
                            </h2>
                        </div>
                        <div className="lg:col-span-5 lg:pt-2">
                            <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
                                Chúng tôi tuyển chọn và cung cấp tài khoản AI, thiết kế và giải trí bản quyền với quy trình kích hoạt tự động siêu tốc, bảo hành 1 đổi 1 minh bạch và chi phí tiết kiệm.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 reveal">
                        {/* Emerald card */}
                        <div className="lg:col-span-7 adv-card-emerald rounded-[28px] p-7 sm:p-9 relative overflow-hidden min-h-[380px] flex flex-col justify-between">
                            <div className="flex items-start justify-between gap-4 relative z-10">
                                <div>
                                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-emerald-300">{adv.left.tag}</span>
                                    <h3 className="text-xl sm:text-2xl font-bold text-white mt-1.5">{adv.left.title}</h3>
                                </div>
                                <button onClick={() => openItem(findProduct(adv.left.match))} aria-label="Xem chi tiết" className="w-11 h-11 rounded-full bg-white text-void-950 flex items-center justify-center text-base font-bold hover:scale-105 transition shrink-0">↗</button>
                            </div>
                            <div className="relative z-10 my-auto pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-24 h-28 rounded-2xl bg-void-950/90 border border-emerald-400/40 shadow-[0_0_30px_rgba(52,211,153,0.28)] flex flex-col items-center justify-center p-3">
                                        <div className="w-12 h-2 rounded-full bg-emerald-300 shadow-[0_0_12px_#6EE7B7] mb-3" />
                                        <span className="font-mono text-xs font-bold text-white">{adv.left.badge}</span>
                                        <span className="text-[10px] text-emerald-300 mt-1">Chính chủ</span>
                                    </div>
                                    <div className="hidden sm:flex items-center">
                                        <span className="w-4 h-4 rounded-full bg-white/25 border border-white flex items-center justify-center"><span className="w-1.5 h-1.5 rounded-full bg-white" /></span>
                                        <div className="w-12 border-t border-dashed border-white/60" />
                                    </div>
                                </div>
                                <div className="zenin-glass rounded-2xl p-5 flex-1 max-w-sm">
                                    <p className="text-xs text-slate-300 leading-relaxed mb-3">{adv.left.desc}</p>
                                    <div className="font-sans text-3xl sm:text-4xl font-semibold text-white tracking-tight">{adv.left.stat}</div>
                                </div>
                            </div>
                        </div>

                        {/* Violet card */}
                        <div className="lg:col-span-5 adv-card-violet rounded-[28px] p-7 sm:p-9 relative overflow-hidden min-h-[380px] flex flex-col justify-between">
                            <div className="flex items-start justify-between gap-4 relative z-10">
                                <div>
                                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-indigo-300">{adv.right.tag}</span>
                                    <h3 className="text-xl sm:text-2xl font-bold text-white mt-1.5">{adv.right.title}</h3>
                                </div>
                                <button onClick={() => openItem(findProduct(adv.right.match))} aria-label="Xem chi tiết" className="w-11 h-11 rounded-full bg-white text-void-950 flex items-center justify-center text-base font-bold hover:scale-105 transition shrink-0">↗</button>
                            </div>
                            <div className="relative z-10 my-auto pt-8">
                                <div className="zenin-glass rounded-2xl p-5">
                                    <div className="flex items-center justify-between gap-3 mb-2">
                                        <span className="font-sans text-3xl sm:text-4xl font-semibold text-white tracking-tight">{adv.right.stat}</span>
                                        <span className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-indigo-400/20 text-indigo-200 border border-indigo-400/30">Auto 24/7</span>
                                    </div>
                                    <p className="text-xs text-slate-300 leading-relaxed">{adv.right.desc}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center mt-7 reveal">
                        <div className="lg:col-span-7 flex items-center gap-3">
                            <button onClick={() => setAdvIdx((advIdx - 1 + advantageSlides.length) % advantageSlides.length)} aria-label="Slide trước" className="w-12 h-12 rounded-full bg-white text-void-950 flex items-center justify-center hover:bg-cyan-200 transition shadow-lg">←</button>
                            <button onClick={() => setAdvIdx((advIdx + 1) % advantageSlides.length)} aria-label="Slide tiếp theo" className="w-12 h-12 rounded-full bg-void-800 border border-white/15 text-white flex items-center justify-center hover:border-cyan-300 transition">→</button>
                            <span className="ml-3 font-mono text-xs text-slate-400">{adv.indicator}</span>
                        </div>
                        <div className="lg:col-span-5">
                            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">Bấm mũi tên để xem nhanh các nhóm sản phẩm chủ lực, hoặc cuộn xuống để xem toàn bộ danh mục.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ==================== 3. ĐÁNH GIÁ ==================== */}
            <section className="py-24 sm:py-32 relative depth-grid-bg border-y border-white/[0.06]">
                <div className="max-w-7xl mx-auto px-5 sm:px-8">
                    <div className="text-center max-w-2xl mx-auto mb-14 reveal">
                        <h2 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-normal tracking-tight text-white">Đánh Giá Từ Khách Hàng</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 reveal">
                        {reviewPages[reviewIdx].map((r, idx) => (
                            <div key={`${reviewIdx}-${idx}`} className={`review-card ${idx === 1 ? "active-glow" : ""} rounded-2xl p-7 flex flex-col justify-between min-h-[260px]`}>
                                <div>
                                    <div className="flex items-center gap-2.5 text-white font-semibold text-sm mb-5">
                                        <span className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-xs">{r.icon}</span>
                                        <span>{r.brand}</span>
                                    </div>
                                    <p className="text-sm text-slate-300 leading-relaxed mb-6">{r.quote}</p>
                                </div>
                                <div className="pt-4 border-t border-white/[0.08]">
                                    <div className="text-sm font-semibold text-white">{r.name}</div>
                                    <div className="text-xs text-slate-500 mt-0.5">{r.role}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="flex items-center justify-center gap-3 mt-10 reveal">
                        <button onClick={() => setReviewIdx((reviewIdx - 1 + reviewPages.length) % reviewPages.length)} aria-label="Đánh giá trước" className="w-10 h-10 rounded-xl bg-void-800 border border-white/15 text-slate-300 hover:text-white hover:border-emerald-400 transition flex items-center justify-center">‹</button>
                        <button onClick={() => setReviewIdx((reviewIdx + 1) % reviewPages.length)} aria-label="Đánh giá tiếp" className="w-10 h-10 rounded-xl bg-void-800 border border-white/15 text-slate-300 hover:text-white hover:border-emerald-400 transition flex items-center justify-center">›</button>
                    </div>
                </div>
            </section>

            {/* ==================== 4. SHOWCASE + DANH MỤC ==================== */}
            <section id="cua-hang" className="py-24 sm:py-32">
                <div className="max-w-7xl mx-auto px-5 sm:px-8">
                    <div className="neon-duo-stage rounded-[32px] p-7 sm:p-12 relative overflow-hidden mb-20 reveal">
                        <div className="relative z-10 text-center">
                            <div className="serif-giant-title text-[16vw] sm:text-[120px] lg:text-[168px] leading-[0.88] select-none pointer-events-none">Amplified</div>
                        </div>
                        <div className="relative z-20 -mt-8 sm:-mt-16 flex justify-center">
                            <svg className="w-72 sm:w-96 h-52 sm:h-64 drop-shadow-[0_28px_40px_rgba(0,0,0,0.85)]" viewBox="0 0 420 260" fill="none">
                                <defs>
                                    <linearGradient id="vCyl" x1="0" y1="0" x2="120" y2="200" gradientUnits="userSpaceOnUse">
                                        <stop offset="0%" stopColor="#1E293B" />
                                        <stop offset="45%" stopColor="#070A0F" />
                                        <stop offset="100%" stopColor="#111827" />
                                    </linearGradient>
                                    <filter id="limeBloom" x="-20%" y="-20%" width="140%" height="140%">
                                        <feGaussianBlur stdDeviation="4.5" result="blur" />
                                        <feMerge>
                                            <feMergeNode in="blur" />
                                            <feMergeNode in="SourceGraphic" />
                                        </feMerge>
                                    </filter>
                                </defs>
                                <g transform="translate(132, 130) rotate(-24)">
                                    <rect x="-52" y="-85" width="104" height="175" rx="18" fill="url(#vCyl)" />
                                    <ellipse cx="0" cy="-82" rx="52" ry="18" fill="#05070A" stroke="#A3E635" strokeWidth="4.5" filter="url(#limeBloom)" />
                                    <text x="0" y="-78" textAnchor="middle" fill="#BEF264" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700">AI PRO</text>
                                </g>
                                <g transform="translate(288, 130) rotate(24)">
                                    <rect x="-52" y="-85" width="104" height="175" rx="18" fill="url(#vCyl)" />
                                    <ellipse cx="0" cy="-82" rx="52" ry="18" fill="#05070A" stroke="#A3E635" strokeWidth="4.5" filter="url(#limeBloom)" />
                                    <text x="0" y="-78" textAnchor="middle" fill="#BEF264" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700">SOCIAL</text>
                                </g>
                            </svg>
                        </div>
                        <div className="relative z-30 grid grid-cols-1 lg:grid-cols-12 gap-5 items-end mt-2">
                            <div className="lg:col-span-5 zenin-glass rounded-2xl p-4 flex items-center gap-4">
                                <div className="w-16 h-16 rounded-xl bg-void-950/90 border border-lime-400/35 flex flex-col items-center justify-center shrink-0">
                                    <span className="font-mono text-xs font-bold text-lime-300">AUTO</span>
                                    <span className="text-[9px] text-slate-400">VIETQR</span>
                                </div>
                                <div>
                                    <div className="text-2xl sm:text-3xl font-bold text-white">24/7</div>
                                    <div className="text-xs text-slate-300 mt-0.5">Hỗ trợ kỹ thuật &amp; cấp tài khoản tự động suốt ngày đêm.</div>
                                </div>
                            </div>
                            <div className="lg:col-span-5 lg:col-start-8 zenin-glass rounded-2xl p-5 sm:p-6 border-lime-300/40">
                                <div className="text-xs font-mono uppercase tracking-wider text-lime-300 mb-1">Hệ sinh thái toàn diện</div>
                                <div className="text-2xl sm:text-3xl font-bold text-white mb-2">{premiumTotal > 0 ? `${premiumTotal}+` : "20+"} Dịch Vụ</div>
                                <p className="text-xs text-slate-300 leading-relaxed">Tài khoản AI, thiết kế, giải trí cùng các dịch vụ tăng trưởng mạng xã hội TikTok, Facebook, Instagram, Twitter (X)...</p>
                            </div>
                        </div>
                    </div>

                    {/* Catalog */}
                    <div className="reveal">
                        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
                            <div>
                                <span className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-300">Bảng giá chính thức</span>
                                <h2 className="font-serif text-3xl sm:text-5xl font-normal text-white mt-2">Danh Mục Sản Phẩm LECHSHOP</h2>
                            </div>
                            <div className="relative">
                                <input
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    type="text"
                                    placeholder="Tìm ChatGPT, Canva, Netflix..."
                                    className="w-full sm:w-64 px-4 py-2.5 pl-9 rounded-full bg-void-800 border border-white/15 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-300"
                                />
                                <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" />
                                </svg>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 mb-8">
                            {categories.map((cat) => (
                                <button
                                    key={cat}
                                    onClick={() => setActiveCategory(cat)}
                                    className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
                                        cat === activeCategory
                                            ? "bg-white text-void-950 shadow-[0_0_20px_rgba(255,255,255,0.25)]"
                                            : "bg-white/[0.04] text-slate-300 border border-white/10 hover:border-cyan-300/40 hover:text-white"
                                    }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                            {loading && products.filter((p) => p.kind === "premium").length === 0
                                ? Array.from({ length: 8 }).map((_, i) => (
                                      <div key={i} className="product-card rounded-2xl p-5 h-[250px] animate-pulse">
                                          <div className="w-11 h-11 rounded-xl bg-white/10 mb-4" />
                                          <div className="h-3 w-1/3 bg-white/10 rounded mb-2" />
                                          <div className="h-4 w-3/4 bg-white/10 rounded mb-6" />
                                          <div className="h-5 w-1/2 bg-white/10 rounded" />
                                      </div>
                                  ))
                                : filtered.length === 0
                                  ? <div className="col-span-full text-center py-14 text-slate-400 text-sm">Không tìm thấy sản phẩm phù hợp{query ? ` với "${query}"` : ""}.</div>
                                  : filtered.map((p) => (
                                        <div key={p.id} onClick={() => openItem(p)} className="product-card rounded-2xl p-5 flex flex-col justify-between cursor-pointer">
                                            <div>
                                                <div className="flex items-start justify-between gap-2 mb-4">
                                                    <div className="w-11 h-11 rounded-xl overflow-hidden border border-white/15 bg-void-950">
                                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                                        <img src={p.image} alt={p.name} loading="lazy" className="w-full h-full object-cover" />
                                                    </div>
                                                    {p.discountPercent ? (
                                                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider bg-cyan-300/20 text-cyan-200 border border-cyan-300/40">-{p.discountPercent}%</span>
                                                    ) : null}
                                                </div>
                                                <div className="text-[11px] text-slate-400 mb-1 truncate">{p.category}</div>
                                                <h3 className="text-base font-bold text-white mb-2 line-clamp-2">{p.name}</h3>
                                                <div className="flex items-center justify-between text-[11px] text-slate-400 mb-4">
                                                    <span className="text-emerald-300">✓ Bảo hành 1 đổi 1</span>
                                                    <span className="font-mono">{p.soldCount.toLocaleString("vi-VN")} đã bán</span>
                                                </div>
                                            </div>
                                            <div className="pt-3.5 border-t border-white/[0.08]">
                                                <div className="flex items-baseline gap-2 mb-3.5">
                                                    <span className="font-mono text-lg font-bold text-white">{p.kind === "premium" && p.price > 0 ? `Từ ${p.priceText}` : p.priceText}</span>
                                                    {p.originalPriceText && <span className="font-mono text-xs text-slate-500 line-through">{p.originalPriceText}</span>}
                                                </div>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        openItem(p);
                                                    }}
                                                    className="w-full py-2 rounded-full text-[11px] font-bold bg-white hover:bg-cyan-200 text-void-950 transition"
                                                >
                                                    {p.kind === "social" ? "Xem dịch vụ" : "Chọn gói & Mua ngay"}
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ==================== 5. CAM KẾT VÀNG ==================== */}
            <section id="cam-ket" className="py-24 sm:py-32 border-t border-white/[0.06] relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-5 sm:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center reveal">
                        <div className="lg:col-span-4">
                            <h2 className="font-serif text-4xl sm:text-5xl font-normal leading-[1.08] text-white mb-10">Cam Kết Vàng<br />Từ LECHSHOP</h2>
                            <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-slate-500 mb-4">quyền lợi cốt lõi</div>
                            <div className="space-y-4">
                                {pillarFeatures.map((f, i) => (
                                    <button
                                        key={f.label}
                                        onClick={() => setPillarIdx(i)}
                                        className={`block text-left text-xl sm:text-2xl font-semibold transition ${i === pillarIdx ? "text-white" : "text-slate-600 hover:text-slate-300"}`}
                                    >
                                        {f.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="lg:col-span-4 flex justify-center">
                            <div className="monolith-tower w-64 sm:w-72 h-[400px] sm:h-[440px] rounded-[28px] relative flex flex-col items-center justify-between py-6 overflow-hidden">
                                <div className="w-24 h-6 rounded-full border border-white/10" />
                                <div className={`monolith-led-strip w-1.5 h-64 rounded-full ${pillar.led}`} />
                                <div className="text-[10px] font-mono tracking-[0.25em] text-slate-500 uppercase">LECHSHOP CORE</div>
                            </div>
                        </div>

                        <div className="lg:col-span-4">
                            <div className="zenin-glass rounded-[26px] p-7 sm:p-8 border-cyan-300/50 shadow-[0_0_45px_rgba(34,211,238,0.18)] transition-all duration-300">
                                <h3 className="text-2xl sm:text-3xl font-bold text-white leading-tight mb-5">
                                    {pillar.title[0]}<br />{pillar.title[1]}
                                </h3>
                                <div className="font-mono text-2xl sm:text-3xl font-semibold text-white mb-4">{pillar.metric}</div>
                                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{pillar.desc}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
