"use client";

import { useMemo, useState } from "react";
import { useSiteConfig } from "@/hooks/use-site-config";
import { useZenin } from "./ui";

const BANK_ID = "TCB";
const ACCOUNT_NO = "467116771167";
const ACCOUNT_NO_DISPLAY = "4671 1677 1167";
const ACCOUNT_OWNER = "NGUYỄN MINH ĐỨC";
const QR_TEMPLATE = "compact2";

const PRESET_AMOUNTS = [50000, 100000, 200000, 500000, 1000000];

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
    const { depositOpen, closeDeposit, user, openAuth, formatPrice, language, showToast } = useZenin();
    const config = useSiteConfig();
    const isEn = language === "EN";

    const [amount, setAmount] = useState<number>(100000);
    const [customInput, setCustomInput] = useState<string>("100000");
    const [guestIdentifier, setGuestIdentifier] = useState<string>("");
    const [copiedField, setCopiedField] = useState<"account" | "note" | null>(null);
    const [submitted, setSubmitted] = useState(false);

    const safeAmount = useMemo(() => {
        const parsed = Number(customInput.replace(/\D/g, ""));
        if (!Number.isFinite(parsed) || parsed < 10000) return amount;
        return parsed;
    }, [customInput, amount]);

    const transferNote = useMemo(() => {
        const rawId = (user?.phone || user?.referralCode || guestIdentifier || "LECHSHOP")
            .trim()
            .replace(/[^a-zA-Z0-9]/g, "")
            .toUpperCase()
            .slice(0, 16);
        return `NAP ${rawId || "LECHSHOP"}`;
    }, [user, guestIdentifier]);

    const qrUrl = `https://img.vietqr.io/image/${BANK_ID}-${ACCOUNT_NO}-${QR_TEMPLATE}.png?addInfo=${encodeURIComponent(
        transferNote
    )}&amount=${safeAmount}`;

    if (!depositOpen) return null;

    const handleSelectPreset = (val: number) => {
        setAmount(val);
        setCustomInput(String(val));
        setSubmitted(false);
    };

    const handleCustomChange = (val: string) => {
        const digits = val.replace(/\D/g, "");
        setCustomInput(digits);
        const num = Number(digits);
        if (Number.isFinite(num) && num >= 10000) {
            setAmount(num);
        }
        setSubmitted(false);
    };

    const handleCopy = async (text: string, field: "account" | "note") => {
        if (await copyText(text)) {
            setCopiedField(field);
            showToast(isEn ? "Copied to clipboard!" : "Đã sao chép!");
            setTimeout(() => setCopiedField(null), 2000);
        }
    };

    const handleConfirmPaid = () => {
        setSubmitted(true);
        showToast(
            isEn
                ? "Transfer received! Your wallet balance will update shortly after verification."
                : "Đã ghi nhận yêu cầu nạp tiền! Số dư sẽ cập nhật ngay sau khi đối soát."
        );
    };

    const zaloUrl = config.social?.zalo || "/lien-he";

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={closeDeposit}
        >
            <div
                className="zenin-glass zenin-scroll rounded-3xl w-full max-w-2xl p-6 sm:p-8 relative max-h-[92vh] overflow-y-auto border border-white/12 bg-[#070B12]/95 text-white shadow-[0_30px_90px_rgba(0,0,0,0.85)]"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    type="button"
                    onClick={closeDeposit}
                    aria-label={isEn ? "Close" : "Đóng"}
                    className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
                >
                    ✕
                </button>

                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 pr-10 mb-5">
                    <div>
                        <span className="font-mono text-[11px] text-cyan-300 uppercase tracking-widest">
                            {isEn ? "WALLET TOP-UP · VIETQR 24/7" : "NẠP TIỀN VÍ · VIETQR 24/7"}
                        </span>
                        <h3 className="font-serif text-2xl sm:text-3xl text-white mt-1">
                            {isEn ? "Top up your balance" : "Nạp tiền vào tài khoản"}
                        </h3>
                    </div>
                    <div className="px-3.5 py-2 rounded-2xl bg-white/[0.05] border border-white/10 text-right">
                        <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                            {isEn ? "Current balance" : "Số dư hiện tại"}
                        </div>
                        <div className="font-mono text-sm font-bold text-cyan-300">
                            {formatPrice(user?.balance ?? 0)}
                        </div>
                    </div>
                </div>

                {/* Amount Selection */}
                <div className="mb-5">
                    <label className="block text-xs font-medium text-slate-300 mb-2">
                        {isEn ? "Select top-up amount (VND)" : "Chọn mệnh giá nạp (VNĐ)"}
                    </label>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-3">
                        {PRESET_AMOUNTS.map((val) => {
                            const active = safeAmount === val;
                            return (
                                <button
                                    key={val}
                                    type="button"
                                    onClick={() => handleSelectPreset(val)}
                                    className={`py-2.5 px-2 rounded-xl font-mono text-xs font-semibold border transition cursor-pointer ${
                                        active
                                            ? "bg-cyan-300/20 border-cyan-300/70 text-cyan-200 shadow-[0_0_20px_rgba(103,232,249,0.2)]"
                                            : "bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/[0.08] hover:text-white"
                                    }`}
                                >
                                    {val.toLocaleString("vi-VN")}đ
                                </button>
                            );
                        })}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-[11px] text-slate-400 mb-1">
                                {isEn ? "Or enter custom amount (min 10,000đ)" : "Hoặc nhập số tiền khác (tối thiểu 10.000đ)"}
                            </label>
                            <div className="relative">
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    value={customInput}
                                    onChange={(e) => handleCustomChange(e.target.value)}
                                    placeholder="100000"
                                    className="w-full px-4 py-2.5 pr-12 rounded-xl bg-white/[0.05] border border-white/12 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-300"
                                />
                                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-400">
                                    VNĐ
                                </span>
                            </div>
                        </div>

                        {!user ? (
                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="text-[11px] text-slate-400">
                                        {isEn ? "Phone / Account ID" : "SĐT / Mã tài khoản nhận"}
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            closeDeposit();
                                            openAuth();
                                        }}
                                        className="text-[11px] text-cyan-300 hover:underline cursor-pointer"
                                    >
                                        {isEn ? "Sign in" : "Đăng nhập"}
                                    </button>
                                </div>
                                <input
                                    type="text"
                                    value={guestIdentifier}
                                    onChange={(e) => setGuestIdentifier(e.target.value)}
                                    placeholder={isEn ? "e.g. 0912345678" : "VD: 0912345678"}
                                    className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-300"
                                />
                            </div>
                        ) : (
                            <div>
                                <label className="block text-[11px] text-slate-400 mb-1">
                                    {isEn ? "Receiving account" : "Tài khoản nhận"}
                                </label>
                                <div className="px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-slate-200 flex items-center justify-between">
                                    <span className="truncate font-medium">{user.fullName}</span>
                                    <span className="font-mono text-xs text-cyan-300 shrink-0 ml-2">{user.phone}</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* VietQR & Bank Details */}
                <div className="flex flex-col sm:flex-row items-center gap-5 p-4 sm:p-5 rounded-2xl bg-[#05070A]/90 border border-white/10 mb-5">
                    <div className="bg-white p-2.5 rounded-2xl shrink-0 shadow-lg">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={qrUrl}
                            alt="VietQR Top Up"
                            className="block w-40 h-40 sm:w-44 sm:h-44 object-contain"
                        />
                    </div>

                    <div className="w-full space-y-2.5 text-xs">
                        <div className="flex justify-between items-center pb-2 border-b border-white/10">
                            <span className="text-slate-400">{isEn ? "Bank" : "Ngân hàng"}</span>
                            <strong className="text-white">Techcombank (TCB)</strong>
                        </div>
                        <div className="flex justify-between items-center pb-2 border-b border-white/10">
                            <span className="text-slate-400">{isEn ? "Account holder" : "Chủ tài khoản"}</span>
                            <strong className="text-white">{ACCOUNT_OWNER}</strong>
                        </div>
                        <div className="flex justify-between items-center pb-2 border-b border-white/10">
                            <span className="text-slate-400">{isEn ? "Account number" : "Số tài khoản"}</span>
                            <button
                                type="button"
                                onClick={() => handleCopy(ACCOUNT_NO, "account")}
                                className="inline-flex items-center gap-1.5 font-mono font-bold text-white hover:text-cyan-300 transition cursor-pointer"
                            >
                                <span>{ACCOUNT_NO_DISPLAY}</span>
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-cyan-300">
                                    {copiedField === "account" ? "✓" : isEn ? "Copy" : "Chép"}
                                </span>
                            </button>
                        </div>
                        <div className="flex justify-between items-center pb-2 border-b border-white/10">
                            <span className="text-slate-400">{isEn ? "Amount" : "Số tiền nạp"}</span>
                            <strong className="font-mono text-sm text-cyan-300">
                                {safeAmount.toLocaleString("vi-VN")}đ
                            </strong>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-slate-400">{isEn ? "Transfer note" : "Nội dung CK"}</span>
                            <button
                                type="button"
                                onClick={() => handleCopy(transferNote, "note")}
                                className="inline-flex items-center gap-1.5 font-mono font-bold text-emerald-300 hover:text-emerald-200 transition cursor-pointer"
                            >
                                <span>{transferNote}</span>
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-400/15 text-emerald-300">
                                    {copiedField === "note" ? "✓" : isEn ? "Copy" : "Chép"}
                                </span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Note & Actions */}
                <p className="text-[11px] text-slate-400 mb-4 leading-relaxed">
                    {isEn
                        ? "* Please keep the exact transfer note so our system can credit your wallet automatically within 1–3 minutes."
                        : "* Vui lòng nhập chính xác nội dung chuyển khoản để hệ thống tự động cộng số dư trong 1–3 phút."}
                </p>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                    <button
                        type="button"
                        onClick={handleConfirmPaid}
                        className="w-full sm:flex-1 py-3 rounded-full text-sm font-bold text-[#05070A] bg-gradient-to-r from-cyan-200 to-teal-300 hover:from-white hover:to-cyan-200 transition shadow-[0_0_24px_rgba(103,232,249,0.28)] cursor-pointer"
                    >
                        {submitted
                            ? isEn
                                ? "✓ Verification requested"
                                : "✓ Đã gửi xác nhận chuyển khoản"
                            : isEn
                              ? "I have completed transfer"
                              : "Tôi đã chuyển khoản"}
                    </button>
                    <a
                        href={zaloUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full sm:w-auto px-5 py-3 rounded-full text-center text-xs font-semibold text-slate-200 bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 transition"
                    >
                        {isEn ? "Support 1:1" : "Hỗ trợ 1:1"}
                    </a>
                </div>
            </div>
        </div>
    );
}
