"use client";

import { useEffect, useMemo, useState } from "react";
import { useSiteConfig } from "@/hooks/use-site-config";
import { useZenin } from "./ui";

type GatewayTab = "bank" | "paypal" | "crypto";
type CryptoNetwork = "TRC20" | "BEP20";

const BIDV_BANK_ID = "BIDV";
const BIDV_ACCOUNT_NO = "467116771167";
const BIDV_ACCOUNT_DISPLAY = "4671 1677 1167";
const BIDV_ACCOUNT_OWNER = "NGUYỄN MINH ĐỨC";

const PAYPAL_RATE = 26075;
const CRYPTO_RATE = 26000;

const CRYPTO_WALLETS: Record<CryptoNetwork, { label: string; address: string; fee: string }> = {
    TRC20: {
        label: "USDT (TRC20)",
        address: "TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE",
        fee: "0 USDT",
    },
    BEP20: {
        label: "USDT (BEP20)",
        address: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
        fee: "0 USDT",
    },
};

const BANK_PRESETS = [20000, 50000, 100000, 200000, 500000, 1000000];
const USD_PRESETS = [5, 10, 20, 50, 100, 200];

const RECENT_HISTORY = [
    { id: "NAP88412", gateway: "BIDV VietQR", amount: "500.000đ", status: "Thành công" as const },
    { id: "NAP88390", gateway: "USDT TRC20", amount: "$50.00", status: "Thành công" as const },
    { id: "NAP88345", gateway: "PayPal", amount: "$20.00", status: "Chờ duyệt" as const },
];

function getBankBonusPercent(vnd: number): number {
    if (vnd >= 5000000) return 4;
    if (vnd >= 1000000) return 3;
    if (vnd >= 500000) return 2;
    if (vnd >= 100000) return 1;
    return 0;
}

function getUsdBonusPercent(usd: number): number {
    if (usd >= 100) return 4;
    if (usd >= 50) return 2;
    if (usd >= 20) return 1;
    return 0;
}

async function copyText(text: string): Promise<boolean> {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        try {
            const ta = document.createElement("textarea");
            ta.value = text;
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            const ok = document.execCommand("copy");
            document.body.removeChild(ta);
            return ok;
        } catch {
            return false;
        }
    }
}

export default function ZeninDepositModal() {
    const { depositOpen, closeDeposit, user, openAuth, formatPrice, showToast } = useZenin();
    const config = useSiteConfig();

    const [tab, setTab] = useState<GatewayTab>("bank");
    const [bankAmount, setBankAmount] = useState<number>(100000);
    const [bankInput, setBankInput] = useState<string>("100000");

    const [usdAmount, setUsdAmount] = useState<number>(20);
    const [usdInput, setUsdInput] = useState<string>("20");
    const [cryptoNetwork, setCryptoNetwork] = useState<CryptoNetwork>("TRC20");

    const [promoCode, setPromoCode] = useState<string>("");
    const [step, setStep] = useState<"form" | "confirm">("form");
    const [copiedKey, setCopiedKey] = useState<string | null>(null);
    const [timeLeft, setTimeLeft] = useState<number>(15 * 60);

    useEffect(() => {
        if (!depositOpen) {
            setStep("form");
            return;
        }
    }, [depositOpen]);

    useEffect(() => {
        if (step !== "confirm") return;
        setTimeLeft(15 * 60);
        const timer = setInterval(() => {
            setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, [step, tab, cryptoNetwork]);

    const safeBankVnd = useMemo(() => {
        const n = Number(bankInput.replace(/\D/g, ""));
        if (!Number.isFinite(n) || n < 20000) return bankAmount;
        return Math.min(n, 1000000000);
    }, [bankInput, bankAmount]);

    const safeUsd = useMemo(() => {
        const n = Number(usdInput.replace(/[^0-9.]/g, ""));
        if (!Number.isFinite(n) || n < 5) return usdAmount;
        return Math.min(n, 1000);
    }, [usdInput, usdAmount]);

    const summary = useMemo(() => {
        if (tab === "bank") {
            const bonusPct = getBankBonusPercent(safeBankVnd);
            const bonusVnd = Math.floor((safeBankVnd * bonusPct) / 100);
            return {
                baseVnd: safeBankVnd,
                bonusPct,
                bonusVnd,
                totalVnd: safeBankVnd + bonusVnd,
            };
        }
        const rate = tab === "paypal" ? PAYPAL_RATE : CRYPTO_RATE;
        const baseVnd = Math.round(safeUsd * rate);
        const bonusPct = getUsdBonusPercent(safeUsd);
        const bonusVnd = Math.floor((baseVnd * bonusPct) / 100);
        return {
            baseVnd,
            bonusPct,
            bonusVnd,
            totalVnd: baseVnd + bonusVnd,
        };
    }, [tab, safeBankVnd, safeUsd]);

    const transferNote = useMemo(() => {
        const raw = (user?.phone || user?.referralCode || "LECHSHOP")
            .trim()
            .replace(/[^a-zA-Z0-9]/g, "")
            .toUpperCase()
            .slice(0, 14);
        return `NAP ${raw || "LECHSHOP"}`;
    }, [user]);

    const bidvQrUrl = `https://img.vietqr.io/image/${BIDV_BANK_ID}-${BIDV_ACCOUNT_NO}-compact2.png?addInfo=${encodeURIComponent(
        transferNote
    )}&amount=${safeBankVnd}`;

    const cryptoWallet = CRYPTO_WALLETS[cryptoNetwork];
    const cryptoQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(
        cryptoWallet.address
    )}`;

    const mm = String(Math.floor(timeLeft / 60)).padStart(2, "0");
    const ss = String(timeLeft % 60).padStart(2, "0");

    if (!depositOpen) return null;

    const handleCopy = async (text: string, key: string) => {
        if (await copyText(text)) {
            setCopiedKey(key);
            showToast("Đã sao chép vào bộ nhớ tạm!");
            setTimeout(() => setCopiedKey(null), 1800);
        }
    };

    const handleStartDeposit = () => {
        if (tab === "bank" && safeBankVnd < 20000) {
            showToast("Số tiền nạp tối thiểu qua Ngân hàng là 20.000đ.");
            return;
        }
        if ((tab === "paypal" || tab === "crypto") && safeUsd < 5) {
            showToast("Số tiền nạp tối thiểu là $5.");
            return;
        }
        setStep("confirm");
    };

    const zaloUrl = config.social?.zalo || "/lien-he";

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md"
            onClick={closeDeposit}
        >
            <div
                className="zenin-scroll relative w-full max-w-5xl max-h-[93vh] overflow-y-auto rounded-3xl bg-[#05070A] border border-white/10 shadow-[0_32px_100px_rgba(0,0,0,0.9)] p-4 sm:p-6 lg:p-7 text-white"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close button */}
                <button
                    type="button"
                    onClick={closeDeposit}
                    aria-label="Đóng"
                    className="absolute top-4 right-4 sm:top-6 sm:right-6 w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition cursor-pointer z-10"
                >
                    ✕
                </button>

                {/* 1. TOP BALANCE BAR */}
                <div className="rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-xl px-4 sm:px-6 py-4 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pr-14">
                    <div>
                        <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-slate-400">
                            SỐ DƯ HIỆN TẠI
                        </div>
                        <div className="flex items-baseline gap-2.5 mt-1">
                            <span className="font-mono text-2xl sm:text-3xl font-bold text-white tracking-tight">
                                {formatPrice(user?.balance ?? 0)}
                            </span>
                            {user && (
                                <span className="text-xs text-cyan-300 font-medium">
                                    · {user.fullName}
                                </span>
                            )}
                            {!user && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        closeDeposit();
                                        openAuth();
                                    }}
                                    className="text-xs text-[#22D3EE] hover:underline cursor-pointer"
                                >
                                    Đăng nhập để đồng bộ ví →
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="inline-flex items-center gap-2 self-start sm:self-center px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-emerald-300 text-xs font-medium">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        <span>Hệ thống nạp tự động 24/7</span>
                    </div>
                </div>

                {/* 2. MAIN 2-COLUMN LAYOUT OR PAYMENT CONFIRMATION */}
                {step === "form" ? (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                        {/* LEFT COLUMN: CREATE DEPOSIT ORDER */}
                        <div className="lg:col-span-7 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-xl p-4 sm:p-6 flex flex-col justify-between">
                            <div>
                                {/* Header & 3 Gateway Tabs */}
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                                    <h2 className="font-serif text-xl sm:text-2xl text-white">Tạo lệnh nạp</h2>
                                    <div className="inline-flex p-1 rounded-full bg-white/[0.04] border border-white/10 self-start">
                                        {(
                                            [
                                                { id: "bank", label: "Ngân hàng" },
                                                { id: "paypal", label: "PayPal" },
                                                { id: "crypto", label: "Crypto" },
                                            ] as const
                                        ).map((item) => {
                                            const active = tab === item.id;
                                            return (
                                                <button
                                                    key={item.id}
                                                    type="button"
                                                    onClick={() => setTab(item.id)}
                                                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                                                        active
                                                            ? "bg-[#22D3EE]/15 text-[#22D3EE] border border-[#22D3EE]/50 shadow-[0_0_16px_rgba(34,211,238,0.25)]"
                                                            : "text-slate-400 hover:text-white border border-transparent"
                                                    }`}
                                                >
                                                    {item.label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* TAB 1: BANK (BIDV) */}
                                {tab === "bank" && (
                                    <div className="space-y-4">
                                        <div className="rounded-2xl bg-white/[0.04] border border-[#22D3EE]/50 shadow-[0_0_24px_rgba(34,211,238,0.12)] p-4">
                                            <div className="flex items-start justify-between gap-3">
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="px-2 py-0.5 rounded-md bg-[#22D3EE]/15 text-[#22D3EE] font-mono text-[11px] font-bold">
                                                            BIDV
                                                        </span>
                                                        <span className="text-sm font-semibold text-white">
                                                            Ngân hàng TMCP Đầu tư và Phát triển Việt Nam
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-slate-400 mt-1.5">
                                                        Hạn mức: <span className="text-slate-200">20.000đ – 1.000.000.000đ</span>
                                                    </p>
                                                </div>
                                                <span className="w-5 h-5 rounded-full bg-[#22D3EE] text-[#05070A] text-xs font-bold flex items-center justify-center shrink-0">
                                                    ✓
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap gap-1.5 mt-3">
                                                {[
                                                    "100k +1%",
                                                    "500k +2%",
                                                    "1tr +3%",
                                                    "5tr +4%",
                                                ].map((badge) => (
                                                    <span
                                                        key={badge}
                                                        className="px-2 py-0.5 rounded-full bg-[#22D3EE]/10 border border-[#22D3EE]/25 text-[#22D3EE] font-mono text-[10px] font-semibold"
                                                    >
                                                        {badge}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-xs text-slate-300 mb-2">
                                                Chọn nhanh số tiền nạp (VNĐ)
                                            </label>
                                            <div className="grid grid-cols-3 gap-2 mb-3">
                                                {BANK_PRESETS.map((val) => {
                                                    const active = safeBankVnd === val;
                                                    return (
                                                        <button
                                                            key={val}
                                                            type="button"
                                                            onClick={() => {
                                                                setBankAmount(val);
                                                                setBankInput(String(val));
                                                            }}
                                                            className={`py-2.5 rounded-xl font-mono text-xs font-semibold border transition cursor-pointer ${
                                                                active
                                                                    ? "bg-[#22D3EE]/15 border-[#22D3EE]/60 text-[#22D3EE]"
                                                                    : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.07] hover:text-white"
                                                            }`}
                                                        >
                                                            {val.toLocaleString("vi-VN")}đ
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                            <div className="relative">
                                                <input
                                                    type="text"
                                                    inputMode="numeric"
                                                    value={bankInput}
                                                    onChange={(e) => {
                                                        const d = e.target.value.replace(/\D/g, "");
                                                        setBankInput(d);
                                                        const num = Number(d);
                                                        if (Number.isFinite(num) && num >= 20000) setBankAmount(num);
                                                    }}
                                                    placeholder="Nhập số tiền tùy ý (tối thiểu 20.000đ)"
                                                    className="w-full px-4 py-3 pr-14 rounded-xl bg-white/[0.04] border border-white/10 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-[#22D3EE]"
                                                />
                                                <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-400">
                                                    VNĐ
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* TAB 2: PAYPAL */}
                                {tab === "paypal" && (
                                    <div className="space-y-4">
                                        <div className="rounded-2xl bg-white/[0.04] border border-[#22D3EE]/50 shadow-[0_0_24px_rgba(34,211,238,0.12)] p-4">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <div className="text-sm font-semibold text-white">PayPal Express</div>
                                                    <div className="text-xs text-slate-400 mt-1">
                                                        Tỷ giá: <span className="text-[#22D3EE] font-mono">~1 USD ≈ 26.075đ</span> · Tối thiểu $5 – Tối đa $1,000
                                                    </div>
                                                </div>
                                                <span className="px-2.5 py-1 rounded-full bg-[#22D3EE]/15 text-[#22D3EE] font-mono text-[11px] font-bold">
                                                    USD
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap gap-1.5 mt-3">
                                                {["$20 +1%", "$50 +2%", "$100 +4%"].map((b) => (
                                                    <span
                                                        key={b}
                                                        className="px-2 py-0.5 rounded-full bg-[#22D3EE]/10 border border-[#22D3EE]/25 text-[#22D3EE] font-mono text-[10px] font-semibold"
                                                    >
                                                        {b}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-xs text-slate-300 mb-2">
                                                Chọn nhanh số tiền (USD)
                                            </label>
                                            <div className="grid grid-cols-3 gap-2 mb-3">
                                                {USD_PRESETS.map((val) => {
                                                    const active = safeUsd === val;
                                                    return (
                                                        <button
                                                            key={val}
                                                            type="button"
                                                            onClick={() => {
                                                                setUsdAmount(val);
                                                                setUsdInput(String(val));
                                                            }}
                                                            className={`py-2.5 rounded-xl font-mono text-xs font-semibold border transition cursor-pointer ${
                                                                active
                                                                    ? "bg-[#22D3EE]/15 border-[#22D3EE]/60 text-[#22D3EE]"
                                                                    : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.07] hover:text-white"
                                                            }`}
                                                        >
                                                            ${val}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                            <div className="relative">
                                                <input
                                                    type="text"
                                                    inputMode="decimal"
                                                    value={usdInput}
                                                    onChange={(e) => {
                                                        const v = e.target.value.replace(/[^0-9.]/g, "");
                                                        setUsdInput(v);
                                                        const num = Number(v);
                                                        if (Number.isFinite(num) && num >= 5) setUsdAmount(num);
                                                    }}
                                                    placeholder="Nhập số USD ($5 – $1,000)"
                                                    className="w-full px-4 py-3 pr-14 rounded-xl bg-white/[0.04] border border-white/10 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-[#22D3EE]"
                                                />
                                                <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-400">
                                                    USD
                                                </span>
                                            </div>
                                            <p className="text-[11px] text-slate-400 mt-1.5">
                                                Quy đổi thực nhận: <span className="font-mono text-[#22D3EE] font-semibold">{summary.totalVnd.toLocaleString("vi-VN")}đ</span>
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* TAB 3: CRYPTO */}
                                {tab === "crypto" && (
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {(["TRC20", "BEP20"] as const).map((net) => {
                                                const active = cryptoNetwork === net;
                                                return (
                                                    <button
                                                        key={net}
                                                        type="button"
                                                        onClick={() => setCryptoNetwork(net)}
                                                        className={`text-left rounded-2xl p-3.5 border transition cursor-pointer ${
                                                            active
                                                                ? "bg-white/[0.05] border-[#22D3EE]/60 shadow-[0_0_20px_rgba(34,211,238,0.15)]"
                                                                : "bg-white/[0.02] border-white/10 hover:bg-white/[0.04]"
                                                        }`}
                                                    >
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-sm font-semibold text-white">
                                                                USDT {net}
                                                            </span>
                                                            <span
                                                                className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] ${
                                                                    active
                                                                        ? "bg-[#22D3EE] border-[#22D3EE] text-[#05070A] font-bold"
                                                                        : "border-white/25"
                                                                }`}
                                                            >
                                                                {active ? "✓" : ""}
                                                            </span>
                                                        </div>
                                                        <div className="text-[11px] text-slate-400 mt-1">
                                                            1 USD ≈ <span className="text-[#22D3EE] font-mono">26.000đ</span>
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        <div className="flex flex-wrap gap-1.5">
                                            {["$20 +1%", "$50 +2%", "$100 +4%"].map((b) => (
                                                <span
                                                    key={b}
                                                    className="px-2 py-0.5 rounded-full bg-[#22D3EE]/10 border border-[#22D3EE]/25 text-[#22D3EE] font-mono text-[10px] font-semibold"
                                                >
                                                    {b}
                                                </span>
                                            ))}
                                        </div>

                                        <div>
                                            <div className="grid grid-cols-3 gap-2 mb-3">
                                                {USD_PRESETS.map((val) => {
                                                    const active = safeUsd === val;
                                                    return (
                                                        <button
                                                            key={val}
                                                            type="button"
                                                            onClick={() => {
                                                                setUsdAmount(val);
                                                                setUsdInput(String(val));
                                                            }}
                                                            className={`py-2.5 rounded-xl font-mono text-xs font-semibold border transition cursor-pointer ${
                                                                active
                                                                    ? "bg-[#22D3EE]/15 border-[#22D3EE]/60 text-[#22D3EE]"
                                                                    : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.07] hover:text-white"
                                                            }`}
                                                        >
                                                            ${val}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                            <div className="relative">
                                                <input
                                                    type="text"
                                                    inputMode="decimal"
                                                    value={usdInput}
                                                    onChange={(e) => {
                                                        const v = e.target.value.replace(/[^0-9.]/g, "");
                                                        setUsdInput(v);
                                                        const num = Number(v);
                                                        if (Number.isFinite(num) && num >= 5) setUsdAmount(num);
                                                    }}
                                                    placeholder="Nhập số USDT ($5 – $1,000)"
                                                    className="w-full px-4 py-3 pr-16 rounded-xl bg-white/[0.04] border border-white/10 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-[#22D3EE]"
                                                />
                                                <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-400">
                                                    USDT
                                                </span>
                                            </div>
                                            <p className="text-[11px] text-slate-400 mt-1.5">
                                                Quy đổi thực nhận: <span className="font-mono text-[#22D3EE] font-semibold">{summary.totalVnd.toLocaleString("vi-VN")}đ</span>
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Common Bottom Section */}
                            <div className="mt-5 pt-4 border-t border-white/10 space-y-4">
                                <div>
                                    <label className="block text-xs text-slate-400 mb-1.5">
                                        Mã khuyến mãi (tuỳ chọn)
                                    </label>
                                    <input
                                        type="text"
                                        value={promoCode}
                                        onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                                        placeholder="VD: LECHVIP"
                                        className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-[#22D3EE]"
                                    />
                                </div>

                                <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-2 text-xs">
                                    <div className="flex justify-between text-slate-400">
                                        <span>Tiền nạp</span>
                                        <span className="font-mono text-white">
                                            {summary.baseVnd.toLocaleString("vi-VN")}đ
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-slate-400">
                                        <span>Thưởng mốc ({summary.bonusPct}%)</span>
                                        <span className="font-mono text-emerald-300">
                                            +{summary.bonusVnd.toLocaleString("vi-VN")}đ
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center pt-2 border-t border-white/10 text-sm font-semibold">
                                        <span className="text-white">Tổng thực nhận</span>
                                        <span className="font-mono text-base text-[#22D3EE]">
                                            {summary.totalVnd.toLocaleString("vi-VN")}đ
                                        </span>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleStartDeposit}
                                    className="w-full py-3.5 rounded-2xl bg-[#22D3EE] hover:bg-cyan-300 text-[#05070A] font-semibold text-sm transition shadow-[0_0_28px_rgba(34,211,238,0.3)] cursor-pointer"
                                >
                                    Nạp tiền ngay
                                </button>
                            </div>
                        </div>

                        {/* RIGHT COLUMN: IMPORTANT NOTES & RECENT HISTORY */}
                        <div className="lg:col-span-5 flex flex-col gap-5">
                            {/* Top Card: Important Notes */}
                            <div className="rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-xl p-5">
                                <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-3.5">
                                    <span className="w-6 h-6 rounded-lg bg-[#22D3EE]/15 text-[#22D3EE] flex items-center justify-center text-xs">
                                        ✦
                                    </span>
                                    Lưu ý quan trọng
                                </h3>
                                <ul className="space-y-2.5 text-xs text-slate-300 leading-relaxed">
                                    <li className="flex items-start gap-2.5">
                                        <span className="text-[#22D3EE] mt-0.5">•</span>
                                        <span>Nhập chính xác nội dung chuyển khoản để hệ thống cộng tiền tự động sau 1–3 phút.</span>
                                    </li>
                                    <li className="flex items-start gap-2.5">
                                        <span className="text-[#22D3EE] mt-0.5">•</span>
                                        <span>Với Crypto, vui lòng chọn đúng mạng lưới (TRC20 / BEP20) để tránh thất thoát tài sản.</span>
                                    </li>
                                    <li className="flex items-start gap-2.5">
                                        <span className="text-[#22D3EE] mt-0.5">•</span>
                                        <span>Sau 5 phút chưa nhận được số dư, hãy nhắn hỗ trợ 1:1 kèm ảnh biên lai.</span>
                                    </li>
                                </ul>
                                <a
                                    href={zaloUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#22D3EE] hover:underline"
                                >
                                    Liên hệ hỗ trợ 1:1 →
                                </a>
                            </div>

                            {/* Bottom Card: Recent Deposit History */}
                            <div className="rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-xl p-5 flex-1">
                                <h3 className="text-sm font-semibold text-white mb-3.5">
                                    Lịch sử nạp gần đây
                                </h3>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead>
                                            <tr className="border-b border-white/10 text-slate-400 font-mono text-[10px] uppercase">
                                                <th className="pb-2 font-medium">Mã GD</th>
                                                <th className="pb-2 font-medium">Cổng nạp</th>
                                                <th className="pb-2 font-medium">Số tiền</th>
                                                <th className="pb-2 font-medium text-right">Trạng thái</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/[0.06]">
                                            {RECENT_HISTORY.map((row) => (
                                                <tr key={row.id} className="text-slate-200">
                                                    <td className="py-2.5 font-mono text-[11px] text-slate-300">
                                                        {row.id}
                                                    </td>
                                                    <td className="py-2.5 text-[11px]">{row.gateway}</td>
                                                    <td className="py-2.5 font-mono text-[11px] text-white">
                                                        {row.amount}
                                                    </td>
                                                    <td className="py-2.5 text-right">
                                                        <span
                                                            className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium ${
                                                                row.status === "Thành công"
                                                                    ? "bg-emerald-500/15 text-emerald-300"
                                                                    : "bg-amber-500/15 text-amber-300"
                                                            }`}
                                                        >
                                                            {row.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    /* 3. PAYMENT CONFIRMATION VIEW */
                    <div className="rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-xl p-5 sm:p-7">
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-white/10">
                            <div>
                                <span className="font-mono text-[11px] text-[#22D3EE] uppercase tracking-widest">
                                    Xác nhận thanh toán
                                </span>
                                <h3 className="font-serif text-2xl text-white mt-0.5">
                                    {tab === "bank"
                                        ? "Chuyển khoản VietQR BIDV"
                                        : tab === "paypal"
                                          ? "Thanh toán qua PayPal"
                                          : `Chuyển khoản USDT (${cryptoNetwork})`}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setStep("form")}
                                className="px-4 py-2 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs text-slate-200 transition cursor-pointer"
                            >
                                ← Quay lại chỉnh sửa
                            </button>
                        </div>

                        {tab === "bank" && (
                            <div className="flex flex-col md:flex-row items-center gap-6">
                                <div className="bg-white p-3 rounded-2xl shrink-0 shadow-xl">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={bidvQrUrl} alt="VietQR BIDV" className="w-48 h-48 object-contain" />
                                </div>
                                <div className="w-full space-y-3 text-xs">
                                    <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.04] border border-white/10">
                                        <span className="text-slate-400">Ngân hàng</span>
                                        <strong className="text-white">BIDV</strong>
                                    </div>
                                    <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.04] border border-white/10">
                                        <span className="text-slate-400">Số tài khoản</span>
                                        <button
                                            type="button"
                                            onClick={() => handleCopy(BIDV_ACCOUNT_NO, "acc")}
                                            className="font-mono font-bold text-white hover:text-[#22D3EE] flex items-center gap-2 cursor-pointer"
                                        >
                                            <span>{BIDV_ACCOUNT_DISPLAY}</span>
                                            <span className="px-2 py-0.5 rounded bg-white/10 text-[#22D3EE] text-[10px]">
                                                {copiedKey === "acc" ? "✓" : "Copy"}
                                            </span>
                                        </button>
                                    </div>
                                    <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.04] border border-white/10">
                                        <span className="text-slate-400">Chủ tài khoản</span>
                                        <strong className="text-white">{BIDV_ACCOUNT_OWNER}</strong>
                                    </div>
                                    <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.04] border border-white/10">
                                        <span className="text-slate-400">Số tiền</span>
                                        <strong className="font-mono text-[#22D3EE] text-sm">
                                            {safeBankVnd.toLocaleString("vi-VN")}đ
                                        </strong>
                                    </div>
                                    <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.04] border border-white/10">
                                        <span className="text-slate-400">Nội dung chuyển khoản</span>
                                        <button
                                            type="button"
                                            onClick={() => handleCopy(transferNote, "note")}
                                            className="font-mono font-bold text-emerald-300 hover:text-emerald-200 flex items-center gap-2 cursor-pointer"
                                        >
                                            <span>{transferNote}</span>
                                            <span className="px-2 py-0.5 rounded bg-emerald-400/15 text-emerald-300 text-[10px]">
                                                {copiedKey === "note" ? "✓" : "Copy"}
                                            </span>
                                        </button>
                                    </div>
                                    <div className="flex items-center gap-2 text-amber-300 pt-1">
                                        <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                                        <span>Đang chờ thanh toán...</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {tab === "paypal" && (
                            <div className="max-w-md mx-auto text-center space-y-4 py-3">
                                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5 space-y-2.5 text-xs">
                                    <div className="flex justify-between text-slate-400">
                                        <span>Số tiền thanh toán</span>
                                        <strong className="font-mono text-white text-sm">${safeUsd.toFixed(2)} USD</strong>
                                    </div>
                                    <div className="flex justify-between text-slate-400">
                                        <span>Thực nhận vào ví</span>
                                        <strong className="font-mono text-[#22D3EE]">
                                            {summary.totalVnd.toLocaleString("vi-VN")}đ
                                        </strong>
                                    </div>
                                    <div className="flex justify-between text-slate-400">
                                        <span>Mã giao dịch</span>
                                        <strong className="font-mono text-slate-200">{transferNote}</strong>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() =>
                                        showToast("Đang chuyển hướng tới cổng thanh toán PayPal...")
                                    }
                                    className="w-full py-3.5 rounded-2xl bg-[#22D3EE] hover:bg-cyan-300 text-[#05070A] font-semibold text-sm transition shadow-[0_0_24px_rgba(34,211,238,0.28)] cursor-pointer"
                                >
                                    Chuyển hướng thanh toán PayPal →
                                </button>
                            </div>
                        )}

                        {tab === "crypto" && (
                            <div className="flex flex-col md:flex-row items-center gap-6">
                                <div className="bg-white p-3 rounded-2xl shrink-0 shadow-xl">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={cryptoQrUrl} alt="Crypto Wallet QR" className="w-44 h-44 object-contain" />
                                </div>
                                <div className="w-full space-y-3 text-xs">
                                    <div className="flex items-center justify-between p-3 rounded-xl bg-amber-500/10 border border-amber-400/25 text-amber-200">
                                        <span>Thời gian giữ tỷ giá</span>
                                        <span className="font-mono text-base font-bold">
                                            {mm}:{ss}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.04] border border-white/10">
                                        <span className="text-slate-400">Mạng lưới</span>
                                        <strong className="font-mono text-[#22D3EE]">{cryptoWallet.label}</strong>
                                    </div>
                                    <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.04] border border-white/10">
                                        <span className="text-slate-400">Số lượng gửi</span>
                                        <strong className="font-mono text-white text-sm">{safeUsd} USDT</strong>
                                    </div>
                                    <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10 space-y-1.5">
                                        <div className="text-slate-400">Địa chỉ ví nhận</div>
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-mono text-[11px] text-white break-all">
                                                {cryptoWallet.address}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => handleCopy(cryptoWallet.address, "crypto")}
                                                className="px-2.5 py-1 rounded bg-white/10 text-[#22D3EE] text-[10px] font-semibold shrink-0 cursor-pointer"
                                            >
                                                {copiedKey === "crypto" ? "✓" : "Copy"}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
