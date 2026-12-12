"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ALL_CATEGORY, formatVND, SOCIAL_CATEGORY, useCatalog, ZProduct } from "./data";
import { useZenin } from "./ui";
import LechLogoMascot from "./LechLogoMascot";
import LechMascot, { defaultMascotConfig } from "./LechMascot";
import { useSiteConfig } from "@/hooks/use-site-config";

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
    const { openProduct, introStage, setIntroStage, formatPrice } = useZenin();
    const { products, loading } = useCatalog();
    const siteConfig = useSiteConfig();
    const mascot = siteConfig.mascot || defaultMascotConfig;

    const [waveAndMascot, setWaveAndMascot] = useState(true);
    const [titleRevealed, setTitleRevealed] = useState(true);
    const [detailsRevealed, setDetailsRevealed] = useState(true);
    const [logoScaleIn, setLogoScaleIn] = useState(true);
    const [advIdx, setAdvIdx] = useState(0);
    const [reviewIdx, setReviewIdx] = useState(0);
    const [pillarIdx, setPillarIdx] = useState(0);
    const [activeCategory, setActiveCategory] = useState(ALL_CATEGORY);
    const [query, setQuery] = useState("");
    const [calloutIdx, setCalloutIdx] = useState(0);
    const [calloutPaused, setCalloutPaused] = useState(false);
    const [animatedPrice, setAnimatedPrice] = useState(148000);
    const rootRef = useRef<HTMLDivElement>(null);
    const cursorGlowRef = useRef<HTMLDivElement>(null);
    const silkVideoRef = useRef<HTMLVideoElement>(null);
    const introTimers = useRef<Array<ReturnType<typeof setTimeout>>>([]);

    useEffect(() => {
        if (silkVideoRef.current) {
            silkVideoRef.current.playbackRate = 0.75;
        }
    }, []);

    const clearIntroTimers = useCallback(() => {
        introTimers.current.forEach(clearTimeout);
        introTimers.current = [];
    }, []);

    const finishIntroNow = useCallback(() => {
        clearIntroTimers();
        try {
            sessionStorage.setItem("lech_zenin_intro_v1", "1");
        } catch {
            /* ignore */
        }
        setIntroStage("done");
        setLogoScaleIn(true);
        setWaveAndMascot(true);
        setTitleRevealed(true);
        setDetailsRevealed(true);
    }, [clearIntroTimers, setIntroStage]);

    const startIntroChoreography = useCallback(() => {
        clearIntroTimers();
        const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
        if (reducedMotion) {
            finishIntroNow();
            return;
        }
        setIntroStage("logo");
        setLogoScaleIn(false);
        setWaveAndMascot(false);
        setTitleRevealed(false);
        setDetailsRevealed(false);

        requestAnimationFrame(() => setLogoScaleIn(true));

        // ~6.8s Apple/Zenin cinematic pacing (slower by ~40%, zero-jank)
        introTimers.current.push(
            setTimeout(() => setIntroStage("word"), 1100),    // Beat 2 (1.1s-2.9s): Duchenne smile + LECHSHOP 1000ms + hold 650ms
            setTimeout(() => setIntroStage("fly"), 3000),     // Beat 3 (3.0s-4.3s): 1300ms smooth fly to Navbar + nav fade-in 800ms
            setTimeout(() => setWaveAndMascot(true), 3900),   // Beat 4 (3.9s-5.3s): 1400ms waves + 1300ms big Mascot rise
            setTimeout(() => {
                setIntroStage("done");
                try {
                    sessionStorage.setItem("lech_zenin_intro_v1", "1");
                } catch {
                    /* ignore */
                }
            }, 4300),
            setTimeout(() => setTitleRevealed(true), 4700),   // Beat 5 (4.7s-6.0s): "Amplified" char stagger 85ms, duration 950ms
            setTimeout(() => setDetailsRevealed(true), 5500)  // Beat 6 (5.5s-6.8s): Avatars 140ms + dash 900ms + count-up 1200ms
        );
    }, [clearIntroTimers, finishIntroNow, setIntroStage]);

    /* Run 6-beat intro on first visit in session */
    useEffect(() => {
        let seen = false;
        try {
            seen = sessionStorage.getItem("lech_zenin_intro_v1") === "1";
        } catch {
            seen = false;
        }
        if (!seen) {
            startIntroChoreography();
        }
        return () => clearIntroTimers();
    }, [startIntroChoreography, clearIntroTimers]);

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

    const calloutItems = useMemo(
        () => products.filter((p) => p.kind === "premium" && p.price > 0),
        [products]
    );

    useEffect(() => {
        if (calloutItems.length <= 1 || calloutPaused) return;
        const timer = setInterval(() => {
            setCalloutIdx((i) => (i + 1) % calloutItems.length);
        }, 3500);
        return () => clearInterval(timer);
    }, [calloutItems.length, calloutPaused]);

    /* Smooth 60fps cursor glow spotlight (desktop only) */
    useEffect(() => {
        const el = cursorGlowRef.current;
        if (!el) return;
        const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
        if (reduced) return;

        let tx = window.innerWidth * 0.5;
        let ty = window.innerHeight * 0.38;
        let cx = tx;
        let cy = ty;
        let raf = 0;

        const onMove = (e: MouseEvent) => {
            tx = e.clientX;
            ty = e.clientY;
        };
        const tick = () => {
            cx += (tx - cx) * 0.12;
            cy += (ty - cy) * 0.12;
            el.style.transform = `translate3d(${cx - 260}px, ${cy - 260}px, 0)`;
            raf = requestAnimationFrame(tick);
        };
        window.addEventListener("mousemove", onMove, { passive: true });
        raf = requestAnimationFrame(tick);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("mousemove", onMove);
        };
    }, []);

    const currentCallout = calloutItems.length > 0 ? calloutItems[calloutIdx % calloutItems.length] : undefined;
    const targetCalloutPrice = currentCallout ? currentCallout.price : 148500;

    /* Smooth 1200ms count-up animation for callout price */
    useEffect(() => {
        if (!detailsRevealed) return;
        const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
        if (reduced) {
            setAnimatedPrice(targetCalloutPrice);
            return;
        }
        const duration = 1200;
        const start = performance.now();
        let raf = 0;
        const tick = (now: number) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            setAnimatedPrice(Math.round(targetCalloutPrice * eased));
            if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [targetCalloutPrice, detailsRevealed]);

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
        <div ref={rootRef} className="antialiased relative">
            {/* Soft Cursor Glow Spotlight (Desktop only) */}
            <div
                ref={cursorGlowRef}
                aria-hidden="true"
                className="hidden md:block pointer-events-none fixed top-0 left-0 w-[520px] h-[520px] rounded-full z-10 will-change-transform"
                style={{
                    background:
                        "radial-gradient(circle, rgba(103, 232, 249, 0.14) 0%, rgba(20, 184, 166, 0.06) 40%, rgba(5, 7, 10, 0) 72%)",
                }}
            />
            {/* ==================== 0. 6-BEAT CINEMATIC INTRO PRELOADER ==================== */}
            <div
                className={`zenin-preloader ${introStage === "done" ? "done" : ""}`}
                style={{
                    background:
                        introStage === "fly"
                            ? "rgba(5, 7, 10, 0)"
                            : undefined,
                }}
                aria-label="Đang tải LECHSHOP"
            >
                <div
                    className="flex items-center transition-transform duration-[1300ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                    style={{
                        willChange: introStage !== "done" ? "transform, opacity" : "auto",
                        transform:
                            introStage === "fly"
                                ? "translate3d(0, calc(-50vh + 44px), 0) scale(0.54)"
                                : "translate3d(0, 0, 0) scale(1)",
                    }}
                >
                    <div
                        className="transition-all duration-[1000ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                        style={{
                            willChange: introStage !== "done" ? "transform, opacity" : "auto",
                            opacity: logoScaleIn ? 1 : 0,
                            transform:
                                introStage === "logo"
                                    ? logoScaleIn
                                        ? "translate3d(16px, 0, 0) scale(1)"
                                        : "translate3d(16px, 0, 0) scale(0.82)"
                                    : "translate3d(-4px, 0, 0) scale(1)",
                        }}
                    >
                        <LechLogoMascot
                            size={72}
                            introMood={introStage === "logo" ? "wake" : "smile"}
                        />
                    </div>
                    <span
                        className="font-sans font-bold text-2xl sm:text-3xl tracking-[0.14em] text-white whitespace-nowrap ml-3 transition-all duration-[1000ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                        style={{
                            willChange: introStage !== "done" ? "transform, opacity" : "auto",
                            opacity: introStage === "logo" ? 0 : 1,
                            clipPath: introStage === "logo" ? "inset(0 100% 0 0)" : "inset(0 0% 0 0)",
                            transform: introStage === "logo" ? "translate3d(-18px, 0, 0)" : "translate3d(0, 0, 0)",
                        }}
                    >
                        LECHSHOP
                    </span>
                </div>
                <button
                    onClick={finishIntroNow}
                    className={`mt-10 text-[11px] font-mono uppercase tracking-[0.2em] text-slate-500 hover:text-cyan-300 transition-opacity duration-300 ${
                        introStage === "fly" || introStage === "done" ? "opacity-0 pointer-events-none" : "opacity-100"
                    }`}
                >
                    Bỏ qua intro →
                </button>
            </div>

            {/* ==================== 1. HERO ==================== */}
            <section id="trang-chu" className="relative -mt-20 sm:-mt-24 pt-20 sm:pt-24 min-h-[100svh] flex flex-col justify-between overflow-hidden">
                {/* Breathing Top Aurora */}
                <div className="hero-top-aurora hero-aurora-breathe absolute inset-0 pointer-events-none" />

                <div className="relative z-10 flex-1 flex flex-col items-center justify-between max-w-7xl w-full mx-auto px-4 sm:px-8 pt-2 pb-4 sm:pb-6">
                    <div className="w-full flex-1 flex flex-col items-center justify-center">
                        <div
                            className={`relative z-20 mb-2 inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.05] border border-white/10 text-[11px] font-medium tracking-wider uppercase text-cyan-200 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                                titleRevealed ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
                            }`}
                        >
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 animate-pulse" />
                            Kho Tài Khoản AI &amp; Dịch Vụ Số Chính Hãng
                        </div>

                        {/* Beat 5: Staggered Character-by-Character "Lechshop" */}
                        <h1
                            aria-label="Lechshop"
                            className="relative z-10 text-[18vw] sm:text-[138px] lg:text-[196px] leading-[0.86] font-normal text-center tracking-[-0.03em] select-none pointer-events-none whitespace-nowrap"
                        >
                            {"Lechshop".split("").map((ch, idx) => (
                                <span
                                    key={idx}
                                    className="serif-giant-char"
                                    style={{
                                        willChange: !detailsRevealed ? "transform, opacity" : "auto",
                                        transitionDelay: titleRevealed ? `${idx * 85}ms` : "0ms",
                                        opacity: titleRevealed ? 1 : 0,
                                        transform: titleRevealed ? "translate3d(0, 0, 0)" : "translate3d(0, 24px, 0)",
                                    }}
                                >
                                    {ch}
                                </span>
                            ))}
                        </h1>

                        {/* Beat 4: Wide Mascot + Orbit Stage */}
                        <div
                            className="relative z-20 -mt-12 sm:-mt-20 lg:-mt-24 flex flex-col items-center w-full transition-all duration-[1300ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                            style={{
                                willChange: !detailsRevealed ? "transform, opacity" : "auto",
                                opacity: waveAndMascot ? 1 : 0,
                                transform: waveAndMascot ? "translate3d(0, 0, 0) scale(1)" : "translate3d(0, 64px, 0) scale(0.92)",
                            }}
                        >
                            <div className="relative w-full max-w-[760px] h-[260px] sm:h-[310px] lg:h-[330px] flex items-center justify-center">
                                <div className="absolute w-64 h-64 rounded-full bg-cyan-400/15 blur-3xl pointer-events-none" />
                                <LechMascot
                                    theme={mascot.theme}
                                    expression={mascot.expression}
                                    showOrbit={mascot.showOrbit ?? true}
                                    renderOrbitCards={false}
                                    tiltDeg={-8}
                                    orbitSpeed={mascot.orbitSpeed ?? 1.0}
                                    lookUpWoa={true}
                                    onOrbitProductClick={(orb) => openItem(findProduct(orb.match))}
                                />

                                {/* 6 Crisp HTML Glassmorphism Orbit Cards */}
                                {/* 1. Claude (far left compact) */}
                                <button
                                    type="button"
                                    onClick={() => openItem(findProduct(/claude/i))}
                                    aria-label="Claude AI Pro"
                                    style={{ animationDelay: "0.4s" }}
                                    className="hero-card-float hidden sm:flex absolute left-[2%] top-[44%] w-11 h-11 rounded-xl bg-[#0B121D]/90 backdrop-blur-xl border border-white/12 hover:border-cyan-300/60 hover:scale-110 transition-all items-center justify-center shadow-[0_12px_30px_rgba(0,0,0,0.65)] cursor-pointer z-20"
                                >
                                    <svg className="w-5 h-5 text-orange-400" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" viewBox="0 0 24 24">
                                        <path d="M12 3v18M3 12h18M5.64 5.64l12.72 12.72M18.36 5.64L5.64 18.36" />
                                    </svg>
                                </button>

                                {/* 2. Netflix (upper left) */}
                                <button
                                    type="button"
                                    onClick={() => openItem(findProduct(/netflix/i))}
                                    style={{ animationDelay: "0s" }}
                                    className="hero-card-float absolute left-[4%] sm:left-[11%] top-[6%] sm:top-[8%] cursor-pointer z-20 group"
                                >
                                    <div className="relative -rotate-[6deg] w-[76px] sm:w-[92px] rounded-2xl bg-[#0B121D]/90 backdrop-blur-xl border border-white/12 group-hover:border-cyan-300/60 group-hover:scale-105 transition-all px-2.5 py-2.5 flex flex-col items-center gap-1.5 shadow-[0_16px_38px_rgba(0,0,0,0.75)]">
                                        <span className="absolute -top-2 right-1.5 px-1.5 py-0.5 rounded-full bg-[#09111D] border border-amber-400/45 font-mono text-[9px] font-bold text-amber-300">
                                            4.9★
                                        </span>
                                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-black/80 flex items-center justify-center">
                                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                                <path fill="#B91C1C" d="M6 3h3.2v18H6zM14.8 3H18v18h-3.2z" />
                                                <path fill="#EF4444" d="M6 3h3.2l8.8 18h-3.2z" />
                                            </svg>
                                        </div>
                                        <span className="text-[11px] font-semibold text-slate-200 leading-none">Netflix</span>
                                    </div>
                                </button>

                                {/* 3. YouTube Premium (lower left) */}
                                <button
                                    type="button"
                                    onClick={() => openItem(findProduct(/youtube/i))}
                                    style={{ animationDelay: "1.1s" }}
                                    className="hero-card-float absolute left-[2%] sm:left-[7%] bottom-[4%] sm:bottom-[5%] cursor-pointer z-20 group"
                                >
                                    <div className="relative -rotate-[4deg] w-[84px] sm:w-[100px] rounded-2xl bg-[#0B121D]/90 backdrop-blur-xl border border-white/12 group-hover:border-cyan-300/60 group-hover:scale-105 transition-all px-2.5 py-2.5 flex flex-col items-center gap-1 shadow-[0_16px_38px_rgba(0,0,0,0.75)]">
                                        <span className="absolute -top-2 right-1.5 px-2 py-0.5 rounded-full bg-[#09111D] border border-emerald-400/40 font-mono text-[9px] font-semibold text-emerald-300 whitespace-nowrap">
                                            Sẵn hàng
                                        </span>
                                        <div className="w-9 h-7 rounded-lg bg-[#EF4444] flex items-center justify-center shadow-[0_0_12px_rgba(239,68,68,0.45)]">
                                            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M8 5v14l11-7z" />
                                            </svg>
                                        </div>
                                        <span className="text-[10px] sm:text-[11px] font-semibold text-slate-100 leading-tight text-center">
                                            YouTube
                                            <br />
                                            <span className="text-[9px] font-normal text-slate-400">Premium</span>
                                        </span>
                                    </div>
                                </button>

                                {/* 4. ChatGPT (upper right) */}
                                <button
                                    type="button"
                                    onClick={() => openItem(findProduct(/chatgpt/i))}
                                    style={{ animationDelay: "0.7s" }}
                                    className="hero-card-float absolute right-[4%] sm:right-[11%] top-[5%] sm:top-[6%] cursor-pointer z-20 group"
                                >
                                    <div className="relative rotate-[6deg] w-[78px] sm:w-[94px] rounded-2xl bg-[#0B121D]/90 backdrop-blur-xl border border-cyan-300/25 group-hover:border-cyan-300/70 group-hover:scale-105 transition-all px-2.5 py-2.5 flex flex-col items-center gap-1.5 shadow-[0_16px_38px_rgba(0,0,0,0.75)]">
                                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center">
                                            <svg className="w-5 h-5 text-emerald-300" fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24">
                                                <path d="M12 2a4.5 4.5 0 00-4.1 2.65A4.5 4.5 0 004.5 11.1a4.5 4.5 0 002.65 7.4A4.5 4.5 0 0012 22a4.5 4.5 0 004.1-2.65 4.5 4.5 0 003.4-6.45 4.5 4.5 0 00-2.65-7.4A4.5 4.5 0 0012 2z" />
                                                <circle cx="12" cy="12" r="2.2" fill="currentColor" />
                                            </svg>
                                        </div>
                                        <span className="text-[11px] font-semibold text-slate-200 leading-none">ChatGPT</span>
                                    </div>
                                </button>

                                {/* 5. CapCut (lower right) */}
                                <button
                                    type="button"
                                    onClick={() => openItem(findProduct(/capcut/i))}
                                    style={{ animationDelay: "1.6s" }}
                                    className="hero-card-float absolute right-[3%] sm:right-[8%] bottom-[4%] sm:bottom-[5%] cursor-pointer z-20 group"
                                >
                                    <div className="relative rotate-[5deg] w-[78px] sm:w-[94px] rounded-2xl bg-[#0B121D]/90 backdrop-blur-xl border border-white/12 group-hover:border-cyan-300/60 group-hover:scale-105 transition-all px-2.5 py-2.5 flex flex-col items-center gap-1.5 shadow-[0_16px_38px_rgba(0,0,0,0.75)]">
                                        <span className="absolute -top-2 right-1.5 px-2 py-0.5 rounded-full bg-[#09111D] border border-cyan-300/40 font-mono text-[9px] font-semibold text-cyan-200 whitespace-nowrap">
                                            1 Đổi 1
                                        </span>
                                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white text-[#05070A] flex items-center justify-center shadow">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                                <path d="M5 7l14 10M5 17L19 7" />
                                            </svg>
                                        </div>
                                        <span className="text-[11px] font-semibold text-slate-200 leading-none">CapCut</span>
                                    </div>
                                </button>

                                {/* 6. Spotify (far right compact) */}
                                <button
                                    type="button"
                                    onClick={() => openItem(findProduct(/spotify/i))}
                                    aria-label="Spotify Premium"
                                    style={{ animationDelay: "2.1s" }}
                                    className="hero-card-float hidden sm:flex absolute right-[2%] top-[34%] w-11 h-11 rounded-xl bg-[#0B121D]/90 backdrop-blur-xl border border-white/12 hover:border-emerald-400/60 hover:scale-110 transition-all items-center justify-center shadow-[0_12px_30px_rgba(0,0,0,0.65)] cursor-pointer z-20"
                                >
                                    <svg className="w-6 h-6" viewBox="0 0 24 24">
                                        <circle cx="12" cy="12" r="10" fill="#22C55E" />
                                        <path d="M7.5 9.8c2.9-.9 6.4-.6 9.1.9M8.3 12.7c2.4-.7 5.2-.5 7.4.7M9 15.4c1.9-.5 4-.3 5.7.6" stroke="#05070A" strokeWidth="1.7" strokeLinecap="round" fill="none" />
                                    </svg>
                                </button>
                            </div>

                            {/* Beat 6: Floating Product Callout Card right below Mascot */}
                            {(() => {
                                const priceLabel = formatPrice(animatedPrice);
                                const titleLabel = currentCallout
                                    ? currentCallout.name.replace(/^Tài khoản\s+/i, "")
                                    : "ChatGPT Plus";
                                return (
                                    <div
                                        onMouseEnter={() => setCalloutPaused(true)}
                                        onMouseLeave={() => setCalloutPaused(false)}
                                        className={`relative z-30 -mt-4 sm:-mt-5 transition-all duration-500 ${
                                            detailsRevealed ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3 pointer-events-none"
                                        }`}
                                    >
                                        <div
                                            key={currentCallout?.id || "default"}
                                            onClick={() => openItem(currentCallout)}
                                            className="relative rounded-2xl bg-[#09131F]/88 backdrop-blur-xl border border-cyan-300/25 px-4 py-2.5 sm:px-5 sm:py-3 flex items-center gap-3.5 sm:gap-5 cursor-pointer hover:border-cyan-300/55 transition-all duration-300 group shadow-[0_18px_45px_rgba(0,0,0,0.75)]"
                                        >
                                            <span className="absolute -top-2.5 right-4 px-2 py-0.5 rounded-full bg-[#0A101B] border border-amber-400/45 font-mono text-[10px] font-bold text-amber-300 shadow">
                                                4.9 ★
                                            </span>
                                            <div className="min-w-0">
                                                <div className="flex items-baseline gap-1.5 text-sm sm:text-base font-semibold text-white whitespace-nowrap">
                                                    <span className="truncate max-w-[140px] sm:max-w-[180px]">{titleLabel}</span>
                                                    <span className="text-slate-500">—</span>
                                                    <span className="font-mono font-bold text-cyan-300">{priceLabel}</span>
                                                </div>
                                                <div className="text-[11px] text-slate-400 mt-0.5 whitespace-nowrap">
                                                    • 1 Đổi 1 • Kích hoạt tức thì
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    openItem(currentCallout);
                                                }}
                                                className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-cyan-300 hover:bg-cyan-200 text-[#05070A] text-xs font-bold transition shadow-[0_0_22px_rgba(103,232,249,0.4)] cursor-pointer"
                                            >
                                                <span>Mua ngay</span>
                                                <span className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition">↗</span>
                                            </button>
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>

                        {/* 2 CTA buttons centered over the silk waves + guide text */}
                        <div
                            className={`relative z-30 mt-5 flex flex-col items-center gap-2.5 transition-all duration-700 ${
                                detailsRevealed ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3 pointer-events-none"
                            }`}
                        >
                            <div className="flex flex-wrap items-center justify-center gap-3">
                                <a
                                    href="#cua-hang"
                                    className="inline-flex items-center gap-2 px-6 py-2.5 sm:py-3 rounded-full bg-gradient-to-r from-[#67E8F9] via-[#5EEAD4] to-[#67E8F9] hover:brightness-110 text-[#05070A] text-xs sm:text-sm font-bold transition shadow-[0_0_32px_rgba(103,232,249,0.45)]"
                                >
                                    <span>Khám phá sản phẩm</span>
                                    <span>↗</span>
                                </a>
                                <a
                                    href="#cua-hang"
                                    className="inline-flex items-center gap-2 px-6 py-2.5 sm:py-3 rounded-full bg-[#0C131E]/85 hover:bg-white/[0.12] border border-white/15 backdrop-blur-xl text-white text-xs sm:text-sm font-semibold transition"
                                >
                                    <span>Bảng giá dịch vụ</span>
                                    <span className="text-slate-400">⌄</span>
                                </a>
                            </div>
                            <p className="text-[11px] sm:text-xs text-slate-400/90 text-center px-3">
                                Rê chuột để mắt xoay 3D • Bấm vào{" "}
                                <span className="text-cyan-300 font-medium">thẻ sản phẩm</span> hoặc{" "}
                                <span className="text-cyan-300 font-medium">Mascot</span> để tương tác
                            </p>
                        </div>
                    </div>

                    {/* Beat 6: Bottom-Left Social Proof Glass Card & Bottom-Right Badges */}
                    <div
                        className={`relative z-30 mt-auto pt-4 pb-2 w-full flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 transition-opacity duration-500 ${
                            detailsRevealed ? "opacity-100" : "opacity-0"
                        }`}
                    >
                        <div className="rounded-full bg-[#0A111A]/85 backdrop-blur-xl border border-white/12 px-3.5 py-2 flex items-center gap-3 shadow-xl">
                            <div className="flex -space-x-2">
                                {[
                                    { label: "HN", cls: "from-cyan-400 to-blue-600", delay: "0ms" },
                                    { label: "MQ", cls: "from-emerald-400 to-teal-700", delay: "120ms" },
                                    { label: "TV", cls: "from-amber-400 to-orange-600", delay: "240ms" },
                                    { label: "KA", cls: "from-fuchsia-400 to-purple-600", delay: "360ms" },
                                ].map((av) => (
                                    <div
                                        key={av.label}
                                        style={{ animationDelay: av.delay }}
                                        className={`${
                                            detailsRevealed ? "proof-avatar-pop" : "opacity-0"
                                        } w-7 h-7 rounded-full border-2 border-[#05070A] bg-gradient-to-br ${av.cls} flex items-center justify-center text-[9px] font-bold text-white`}
                                    >
                                        {av.label}
                                    </div>
                                ))}
                            </div>
                            <div>
                                <div className="text-xs text-white font-semibold flex items-center gap-1.5 whitespace-nowrap">
                                    <span className="text-amber-400">★</span>
                                    <span>18.521+ thành viên tin dùng</span>
                                </div>
                                <div className="text-[10px] text-slate-400">4.9/5 (3.2k đánh giá)</div>
                            </div>
                        </div>

                        <div className="flex flex-col sm:items-end gap-2">
                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0B121D]/85 border border-white/12 backdrop-blur-xl text-[11px] font-medium text-slate-200">
                                <span className="text-amber-300">⚡</span>
                                <span>Kích hoạt tự động 24/7 • Hỗ trợ 1:1</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                                <button
                                    onClick={startIntroChoreography}
                                    className="text-[11px] font-mono text-slate-500 hover:text-cyan-300 transition cursor-pointer"
                                    title="Xem lại hiệu ứng mở màn"
                                >
                                    ↺ Xem intro
                                </button>
                                <a href="#cua-hang" className="text-[11px] font-mono uppercase tracking-[0.18em] text-slate-400 hover:text-cyan-300 transition">
                                    CUỘN ĐỂ KHÁM PHÁ ↓
                                </a>
                                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B121D]/90 border border-white/12 backdrop-blur-xl text-[11px] font-medium text-slate-200">
                                    <svg className="w-3.5 h-3.5 text-emerald-400 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                                    </svg>
                                    <span>Hệ thống bảo mật 256-bit</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Beat 4: 3D Silk Wave Video Background */}
                <div
                    className="absolute inset-x-0 bottom-0 h-[52%] z-0 pointer-events-none overflow-hidden [mask-image:linear-gradient(to_bottom,transparent_0%,black_30%,black_100%)] transition-all duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                    style={{
                        willChange: !detailsRevealed ? "transform, opacity" : "auto",
                        opacity: waveAndMascot ? 1 : 0,
                        transform: waveAndMascot ? "translate3d(0, 0, 0)" : "translate3d(0, 56px, 0)",
                    }}
                >
                    <video
                        ref={silkVideoRef}
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="auto"
                        src="/silk-wave.mp4"
                        onLoadedMetadata={(e) => {
                            e.currentTarget.playbackRate = 0.75;
                        }}
                        className="h-full w-full object-cover object-bottom opacity-95 scale-[1.2] origin-top-left"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-[#05070A] via-transparent to-[#05070A]/80 pointer-events-none" />
                </div>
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
                            <div
                                key={`${reviewIdx}-${idx}`}
                                style={{ transitionDelay: `${idx * 60}ms` }}
                                className={`review-card stagger-card ${idx === 1 ? "active-glow" : ""} rounded-2xl p-7 flex flex-col justify-between min-h-[260px]`}
                            >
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
                                  : filtered.map((p, idx) => (
                                        <div
                                            key={p.id}
                                            onClick={() => openItem(p)}
                                            style={{ transitionDelay: `${(idx % 8) * 60}ms` }}
                                            className="product-card stagger-card rounded-2xl p-5 flex flex-col justify-between cursor-pointer"
                                        >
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
                                                    <span className="font-mono text-lg font-bold text-white">
                                                        {p.price > 0
                                                            ? `${p.kind === "premium" ? "Từ " : ""}${formatPrice(p.price)}`
                                                            : p.priceText}
                                                    </span>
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
