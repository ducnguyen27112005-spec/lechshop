"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { CartItem } from "@/types/cart";
import { createCustomerRequest } from "@/lib/strapi";
import { useSiteConfig } from "@/hooks/use-site-config";
import { AppliedCoupon, useZenin } from "./ui";
import { formatVND, loadProductDetail, ProductDetail, ZPlan } from "./data";
import ZeninAuthModal from "./ZeninAuthModal";
import ZeninDepositModal from "./ZeninDepositModal";

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

export function calcDiscount(total: number, coupon: AppliedCoupon | null): number {
    if (!coupon) return 0;
    const raw = Math.floor((total * coupon.discountPercent) / 100);
    return coupon.maxDiscountAmount ? Math.min(raw, coupon.maxDiscountAmount) : raw;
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

const closeBtn =
    "absolute top-5 right-5 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center z-10";
const modalShell = "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm";
const inputCls =
    "w-full px-4 py-3 rounded-2xl bg-void-800 border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-300";

/* -------------------------------------------------------------------------- */
/*  Coupon box (shared by Cart drawer & Checkout modal) — real API            */
/* -------------------------------------------------------------------------- */

export function CouponBox({ productId, email }: { productId?: string; email?: string }) {
    const { coupon, setCoupon } = useZenin();
    const [code, setCode] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const apply = async () => {
        const c = code.trim();
        if (!c) return;
        setLoading(true);
        setError("");
        try {
            const res = await fetch("/api/discounts/validate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code: c, email: email || undefined, productId }),
            });
            const r = await res.json();
            if (r.valid) {
                setCoupon({
                    code: r.code,
                    discountPercent: r.discountPercent,
                    maxDiscountAmount: r.maxDiscountAmount || null,
                });
                setCode("");
            } else {
                setCoupon(null);
                setError(r.message || "Mã không hợp lệ");
            }
        } catch {
            setError("Lỗi hệ thống, vui lòng thử lại");
        } finally {
            setLoading(false);
        }
    };

    if (coupon) {
        return (
            <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-full bg-emerald-400/10 border border-emerald-400/30 text-xs">
                <span className="text-emerald-300">
                    Mã <strong className="font-mono">{coupon.code}</strong> · giảm {coupon.discountPercent}%
                    {coupon.maxDiscountAmount ? ` (tối đa ${formatVND(coupon.maxDiscountAmount)})` : ""}
                </span>
                <button type="button" onClick={() => setCoupon(null)} className="text-slate-400 hover:text-white">
                    Bỏ mã
                </button>
            </div>
        );
    }

    return (
        <div>
            <div className="flex gap-2">
                <input
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            e.preventDefault();
                            apply();
                        }
                    }}
                    placeholder="Nhập mã ưu đãi"
                    className="flex-1 min-w-0 px-4 py-2.5 rounded-full bg-void-800 border border-white/15 font-mono text-xs text-white uppercase focus:outline-none focus:border-cyan-300"
                />
                <button
                    type="button"
                    onClick={apply}
                    disabled={loading || !code.trim()}
                    className="px-5 py-2.5 rounded-full text-xs font-bold bg-white text-void-950 hover:bg-cyan-200 transition disabled:opacity-50"
                >
                    {loading ? "..." : "Áp dụng"}
                </button>
            </div>
            {error && <p className="text-xs text-rose-400 mt-2">{error}</p>}
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/*  Product detail modal (plan selection)                                     */
/* -------------------------------------------------------------------------- */

function ProductModal() {
    const { productSlug, productHint, closeProduct, openCheckout, openCart, showToast } = useZenin();
    const { addItem } = useCart();
    const [detail, setDetail] = useState<ProductDetail | null>(null);
    const [loading, setLoading] = useState(false);
    const [planId, setPlanId] = useState<string | null>(null);

    useEffect(() => {
        if (!productSlug) return;
        let alive = true;
        setDetail(null);
        setPlanId(null);
        setLoading(true);
        loadProductDetail(productSlug).then((d) => {
            if (!alive) return;
            setDetail(d);
            const first = d?.plans.find((p) => p.inStock !== false);
            setPlanId(first ? first.id : null);
            setLoading(false);
        });
        return () => {
            alive = false;
        };
    }, [productSlug]);

    if (!productSlug) return null;

    const plan: ZPlan | undefined = detail?.plans.find((p) => p.id === planId);
    const name = detail?.name || productHint?.name || "Sản phẩm";
    const image = detail?.image || productHint?.image;

    const buildItem = (): Omit<CartItem, "quantity"> | null => {
        if (!plan) return null;
        return {
            id: `${productSlug}-${plan.id}`,
            name,
            price: plan.price,
            planLabel: plan.label,
            image: image || `/images/${productSlug}.jpg`,
        };
    };

    const handleAdd = () => {
        const item = buildItem();
        if (!item) return;
        addItem(item);
        showToast(`Đã thêm "${name} (${plan!.label})" vào giỏ hàng`);
        closeProduct();
    };

    const handleBuyNow = () => {
        const item = buildItem();
        if (!item) return;
        openCheckout([{ ...item, quantity: 1 }], true);
    };

    return (
        <div className={modalShell} onClick={closeProduct}>
            <div
                className="zenin-glass zenin-scroll rounded-3xl w-full max-w-lg p-6 sm:p-8 relative max-h-[92vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                <button onClick={closeProduct} aria-label="Đóng" className={closeBtn}>
                    ✕
                </button>

                <div className="flex items-center gap-3.5 mb-4 pr-10">
                    <div className="w-14 h-14 rounded-2xl overflow-hidden border border-cyan-300/40 bg-void-950 shrink-0 flex items-center justify-center">
                        {image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={image} alt={name} className="w-full h-full object-cover" />
                        ) : (
                            <span className="font-mono text-xs text-cyan-300">LECH</span>
                        )}
                    </div>
                    <div className="min-w-0">
                        <span className="text-xs font-mono text-cyan-300">Tài khoản Premium</span>
                        <h3 className="font-serif text-2xl text-white leading-tight">{name}</h3>
                    </div>
                </div>

                {loading && <div className="py-12 text-center text-sm text-slate-400">Đang tải gói dịch vụ...</div>}

                {!loading && !detail && (
                    <div className="py-10 text-center text-sm text-slate-400">
                        Không tải được thông tin sản phẩm. Vui lòng thử lại sau.
                    </div>
                )}

                {!loading && detail && (
                    <>
                        <p className="text-sm text-slate-300 leading-relaxed mb-5">{detail.desc}</p>

                        <div className="mb-5">
                            <div className="text-xs font-semibold text-slate-300 mb-2.5">Chọn gói thời hạn:</div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                                {detail.plans.map((p) => {
                                    const out = p.inStock === false;
                                    const active = p.id === planId;
                                    return (
                                        <button
                                            key={p.id}
                                            type="button"
                                            disabled={out}
                                            onClick={() => setPlanId(p.id)}
                                            className={`relative p-3 rounded-2xl border text-left transition ${
                                                out
                                                    ? "opacity-40 cursor-not-allowed bg-white/[0.02] border-white/10 text-slate-500"
                                                    : active
                                                      ? "bg-cyan-300/15 border-cyan-300 text-white"
                                                      : "bg-white/[0.04] border-white/10 text-slate-400 hover:border-white/25"
                                            }`}
                                        >
                                            <div className="text-xs font-bold">{p.label}</div>
                                            <div className="font-mono text-xs text-cyan-300 mt-0.5">
                                                {formatVND(p.price)}
                                            </div>
                                            {p.originalPrice ? (
                                                <div className="font-mono text-[10px] text-slate-500 line-through">
                                                    {formatVND(p.originalPrice)}
                                                </div>
                                            ) : null}
                                            {out ? (
                                                <div className="text-[10px] text-rose-400 mt-0.5">Hết hàng</div>
                                            ) : p.description ? (
                                                <div className="text-[10px] text-emerald-300 mt-0.5 leading-snug">
                                                    {p.description}
                                                </div>
                                            ) : p.discount ? (
                                                <div className="text-[10px] text-emerald-300 mt-0.5">-{p.discount}%</div>
                                            ) : null}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <ul className="text-xs text-slate-300 space-y-2 mb-6 p-4 rounded-2xl bg-void-950/75 border border-white/10">
                            <li>✓ Kích hoạt tự động sau khi chuyển khoản VietQR</li>
                            <li>✓ Bảo hành 1 đổi 1 xuyên suốt thời hạn gói{plan ? ` ${plan.label.toLowerCase()}` : ""}</li>
                            <li>✓ Hỗ trợ kỹ thuật 1-1 qua Zalo</li>
                        </ul>

                        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
                            <div>
                                <div className="text-xs text-slate-400">Giá gói đã chọn</div>
                                <div className="font-mono text-2xl font-bold text-cyan-300">
                                    {plan ? formatVND(plan.price) : "0đ"}
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={handleAdd}
                                    disabled={!plan}
                                    className="px-4 py-3 rounded-full text-xs font-semibold bg-white/10 hover:bg-white/20 text-white transition disabled:opacity-40"
                                >
                                    Thêm giỏ
                                </button>
                                <button
                                    onClick={handleBuyNow}
                                    disabled={!plan}
                                    className="px-6 py-3 rounded-full text-xs font-bold bg-white hover:bg-cyan-200 text-void-950 transition disabled:opacity-40"
                                >
                                    Mua ngay
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/*  Cart drawer                                                               */
/* -------------------------------------------------------------------------- */

function CartDrawer() {
    const { cartOpen, closeCart, openCheckout, coupon, showToast } = useZenin();
    const { items, updateQuantity, removeItem, totalPrice } = useCart();

    const discount = calcDiscount(totalPrice, coupon);
    const total = Math.max(0, totalPrice - discount);

    return (
        <>
            <div
                onClick={closeCart}
                className={`fixed inset-0 z-50 bg-black/75 backdrop-blur-sm transition-opacity duration-300 ${
                    cartOpen ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
            />
            <aside
                aria-hidden={!cartOpen}
                className={`fixed top-0 right-0 z-50 h-full w-full max-w-md bg-void-900 border-l border-white/15 shadow-2xl transform transition-transform duration-300 flex flex-col ${
                    cartOpen ? "translate-x-0" : "translate-x-full"
                }`}
            >
                <div className="p-6 border-b border-white/10 flex items-center justify-between">
                    <div>
                        <h3 className="font-serif text-2xl text-white">Giỏ hàng</h3>
                        <p className="text-xs text-slate-400 mt-0.5">Có mã ưu đãi? Nhập bên dưới để được giảm giá</p>
                    </div>
                    <button
                        onClick={closeCart}
                        aria-label="Đóng giỏ hàng"
                        className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
                    >
                        ✕
                    </button>
                </div>

                <div className="zenin-scroll flex-1 overflow-y-auto p-6 space-y-3.5">
                    {items.length === 0 ? (
                        <div className="text-center py-14 text-slate-400 text-sm">Giỏ hàng của bạn đang trống.</div>
                    ) : (
                        items.map((item) => (
                            <div
                                key={item.id}
                                className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-void-800 border border-white/10"
                            >
                                <div className="min-w-0">
                                    <div className="text-sm font-semibold text-white truncate">
                                        {item.name}
                                        {item.planLabel ? ` (${item.planLabel})` : ""}
                                    </div>
                                    <div className="font-mono text-xs text-cyan-300 mt-0.5">{formatVND(item.price)}</div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    <button
                                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                        className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white"
                                        aria-label="Giảm"
                                    >
                                        -
                                    </button>
                                    <span className="w-5 text-center font-mono text-xs text-white">{item.quantity}</span>
                                    <button
                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                        className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white"
                                        aria-label="Tăng"
                                    >
                                        +
                                    </button>
                                    <button
                                        onClick={() => removeItem(item.id)}
                                        className="w-7 h-7 rounded-full text-slate-500 hover:text-rose-400"
                                        aria-label="Xóa"
                                    >
                                        ✕
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="p-6 border-t border-white/10 bg-void-950 space-y-4">
                    <CouponBox productId={items[0]?.id} />

                    <div className="space-y-1.5 text-sm">
                        <div className="flex justify-between text-slate-400">
                            <span>Tạm tính</span>
                            <span className="font-mono">{formatVND(totalPrice)}</span>
                        </div>
                        {discount > 0 && (
                            <div className="flex justify-between text-emerald-300">
                                <span>Giảm giá ({coupon?.code})</span>
                                <span className="font-mono">-{formatVND(discount)}</span>
                            </div>
                        )}
                        <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-white/10">
                            <span>Tổng thanh toán</span>
                            <span className="font-mono text-cyan-300">{formatVND(total)}</span>
                        </div>
                    </div>

                    <button
                        onClick={() => {
                            if (items.length === 0) {
                                showToast("Vui lòng thêm ít nhất 1 sản phẩm vào giỏ hàng.");
                                return;
                            }
                            openCheckout(items, false);
                        }}
                        className="w-full py-3.5 rounded-full text-sm font-bold text-void-950 bg-gradient-to-r from-cyan-200 to-teal-300 hover:from-white hover:to-cyan-200 transition shadow-[0_0_28px_rgba(103,232,249,0.3)]"
                    >
                        Thanh toán VietQR
                    </button>
                </div>
            </aside>
        </>
    );
}

/* -------------------------------------------------------------------------- */
/*  Checkout modal: step 1 = info form, step 2 = VietQR                        */
/* -------------------------------------------------------------------------- */

// Same bank constants as the existing /thanh-toan/thanh-cong page
const BANK_ID = "TCB";
const ACCOUNT_NO = "467116771167";
const QR_TEMPLATE = "compact2";

function CheckoutModal() {
    const { checkout, closeCheckout, coupon, setCoupon, openLookup, showToast } = useZenin();
    const { clearCart } = useCart();

    const [form, setForm] = useState({ name: "", phone: "", email: "", notes: "", agree: false });
    const [submitting, setSubmitting] = useState(false);
    const [order, setOrder] = useState<{ code: string; amount: number } | null>(null);
    const [timeLeft, setTimeLeft] = useState(15 * 60);
    const [copied, setCopied] = useState(false);

    // reset when modal opens
    useEffect(() => {
        if (checkout) {
            setOrder(null);
            setSubmitting(false);
            setTimeLeft(15 * 60);
        }
    }, [checkout]);

    // countdown in step 2
    useEffect(() => {
        if (!order || timeLeft <= 0) return;
        const t = setInterval(() => setTimeLeft((s) => s - 1), 1000);
        return () => clearInterval(t);
    }, [order, timeLeft]);

    const items = checkout?.items || [];
    const subtotal = useMemo(() => items.reduce((s, i) => s + i.price * i.quantity, 0), [items]);
    const discount = calcDiscount(subtotal, coupon);
    const finalTotal = Math.max(0, subtotal - discount);

    if (!checkout) return null;

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        if (items.length === 0) {
            showToast("Giỏ hàng của bạn đang trống!");
            return;
        }
        if (!form.name || !form.phone || !form.email || !form.agree) {
            showToast("Vui lòng điền đầy đủ thông tin và đồng ý điều khoản!");
            return;
        }

        setSubmitting(true);
        const orderCode = `ORD-${Date.now().toString().slice(-6)}`;

        try {
            const result = await createCustomerRequest({
                fullName: form.name,
                email: form.email,
                contact: form.phone,
                serviceType: "premium",
                serviceName: `Đơn hàng ${items.length} sản phẩm`,
                orderCode,
                products: items,
                totalAmount: finalTotal,
                paymentMethod: "vietqr",
                note: form.notes + (coupon ? ` | Mã giảm giá: ${coupon.code} (-${coupon.discountPercent}%)` : ""),
                status: "new",
            });
            if (!result) throw new Error("create failed");

            if (coupon) {
                try {
                    await fetch("/api/discounts/use", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ code: coupon.code }),
                    });
                } catch {
                    /* silent: order already placed */
                }
            }

            if (checkout.isBuyNow) {
                sessionStorage.removeItem("buyNowItem");
            } else {
                clearCart();
            }
            setCoupon(null);
            setOrder({ code: orderCode, amount: finalTotal });
            setTimeLeft(15 * 60);
        } catch {
            showToast("Có lỗi xảy ra trong quá trình đặt hàng, vui lòng thử lại!");
        } finally {
            setSubmitting(false);
        }
    };

    // ----- step 2 values (identical derivation to /thanh-toan/thanh-cong) -----
    const transferContent = order ? `STK${order.code.replace(/[^a-zA-Z0-9]/g, "").replace("ORD", "")}` : "";
    const qrUrl = order
        ? `https://img.vietqr.io/image/${BANK_ID}-${ACCOUNT_NO}-${QR_TEMPLATE}.png?addInfo=${encodeURIComponent(
              transferContent
          )}&amount=${order.amount}`
        : "";
    const mm = String(Math.floor(Math.max(timeLeft, 0) / 60)).padStart(2, "0");
    const ss = String(Math.max(timeLeft, 0) % 60).padStart(2, "0");

    return (
        <div className={modalShell} onClick={closeCheckout}>
            <div
                className="zenin-glass zenin-scroll rounded-3xl w-full max-w-lg p-6 sm:p-8 relative max-h-[92vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                <button onClick={closeCheckout} aria-label="Đóng" className={closeBtn}>
                    ✕
                </button>

                {!order ? (
                    <form onSubmit={submit}>
                        <span className="font-mono text-xs text-cyan-300 uppercase tracking-widest">Bước 1 / 2</span>
                        <h3 className="font-serif text-2xl sm:text-3xl text-white mt-1 mb-5 pr-10">
                            Thông tin nhận tài khoản
                        </h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs text-slate-300 mb-1.5">Họ và tên *</label>
                                <input
                                    className={inputCls}
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    placeholder="Nguyễn Văn A"
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs text-slate-300 mb-1.5">Số điện thoại / Zalo *</label>
                                    <input
                                        className={inputCls}
                                        type="tel"
                                        value={form.phone}
                                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                        placeholder="09xx xxx xxx"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-slate-300 mb-1.5">Email nhận thông tin *</label>
                                    <input
                                        className={inputCls}
                                        type="email"
                                        value={form.email}
                                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                                        placeholder="khachhang@gmail.com"
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs text-slate-300 mb-1.5">Ghi chú đơn hàng (tuỳ chọn)</label>
                                <textarea
                                    className={inputCls}
                                    rows={2}
                                    value={form.notes}
                                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                                    placeholder="Yêu cầu giao hàng đặc biệt..."
                                />
                            </div>

                            <CouponBox productId={items[0]?.id} email={form.email} />
                            <a
                                href="/uu-dai-sinh-vien"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block text-[11px] text-slate-400 hover:text-cyan-300"
                            >
                                Bạn là sinh viên? Nhận mã giảm giá sinh viên →
                            </a>

                            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1.5 text-xs">
                                {items.map((i) => (
                                    <div key={i.id} className="flex justify-between gap-3 text-slate-300">
                                        <span className="truncate">
                                            {i.name}
                                            {i.planLabel ? ` - ${i.planLabel}` : ""} × {i.quantity}
                                        </span>
                                        <span className="font-mono shrink-0">{formatVND(i.price * i.quantity)}</span>
                                    </div>
                                ))}
                                {discount > 0 && (
                                    <div className="flex justify-between text-emerald-300 pt-1.5 border-t border-white/10">
                                        <span>Giảm giá ({coupon?.code})</span>
                                        <span className="font-mono">-{formatVND(discount)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between items-center pt-2 border-t border-white/10">
                                    <span className="text-slate-400">Tổng thanh toán</span>
                                    <span className="font-mono text-lg font-bold text-cyan-300">{formatVND(finalTotal)}</span>
                                </div>
                            </div>

                            <label className="flex items-start gap-2 text-xs text-slate-300 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={form.agree}
                                    onChange={(e) => setForm({ ...form, agree: e.target.checked })}
                                    className="mt-0.5 accent-cyan-300"
                                />
                                <span>
                                    Tôi đã đọc và đồng ý với{" "}
                                    <a
                                        href="/chinh-sach-bao-mat"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-cyan-300 underline"
                                    >
                                        Điều khoản &amp; Chính sách
                                    </a>{" "}
                                    của website *
                                </span>
                            </label>

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full py-3.5 rounded-full text-sm font-bold text-void-950 bg-white hover:bg-cyan-200 transition disabled:opacity-60"
                            >
                                {submitting ? "Đang xử lý..." : "Tạo mã VietQR thanh toán"}
                            </button>
                        </div>
                    </form>
                ) : (
                    <div>
                        <span className="font-mono text-xs text-cyan-300 uppercase tracking-widest">Quét mã VietQR</span>
                        <h3 className="font-serif text-2xl text-white mt-1 mb-1 pr-10">Đặt hàng thành công!</h3>
                        <p className="text-xs text-slate-400 mb-4">
                            Mã đơn hàng: <span className="font-mono text-white">#{order.code}</span>
                        </p>

                        <div className="mb-4 px-4 py-2.5 rounded-2xl bg-rose-500/10 border border-rose-400/25 text-xs text-rose-300 flex items-center justify-between">
                            <span>{timeLeft > 0 ? "Vui lòng thanh toán trong" : "Mã QR đã hết hạn — hãy đặt lại đơn"}</span>
                            <span className="font-mono text-lg font-bold tracking-widest">
                                {mm}:{ss}
                            </span>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-void-950/90 border border-white/10 mb-5">
                            <div className="bg-white p-3 rounded-2xl shrink-0">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={qrUrl} alt="VietQR Payment" className="block w-40 h-40 object-contain" />
                            </div>
                            <div className="w-full space-y-2.5 text-xs">
                                <div className="flex justify-between pb-2 border-b border-white/10">
                                    <span className="text-slate-400">Chủ TK</span>
                                    <strong className="text-white">NGUYỄN MINH ĐỨC</strong>
                                </div>
                                <div className="flex justify-between pb-2 border-b border-white/10">
                                    <span className="text-slate-400">Số TK</span>
                                    <strong className="font-mono text-white">4671 1677 1167</strong>
                                </div>
                                <div className="flex justify-between pb-2 border-b border-white/10">
                                    <span className="text-slate-400">Số tiền</span>
                                    <strong className="font-mono text-cyan-300">{formatVND(order.amount)}</strong>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-400">Nội dung</span>
                                    <button
                                        onClick={async () => {
                                            if (await copyText(transferContent)) {
                                                setCopied(true);
                                                setTimeout(() => setCopied(false), 2000);
                                            }
                                        }}
                                        className="font-mono font-bold text-emerald-300 underline"
                                    >
                                        {transferContent} {copied ? "✓" : ""}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <p className="text-[11px] text-slate-400 mb-1">
                            * Mã <span className="font-mono text-cyan-300">{transferContent}</span> cũng là mã dùng để tra
                            cứu đơn hàng.
                        </p>
                        <p className="text-[11px] text-slate-500 italic mb-5">
                            * Hệ thống tự động xác nhận trong 1-5 phút.
                        </p>

                        <button
                            onClick={() => {
                                const code = order.code;
                                closeCheckout();
                                openLookup(code);
                            }}
                            className="w-full py-3.5 rounded-full text-sm font-bold text-void-950 bg-gradient-to-r from-cyan-200 to-teal-300 hover:from-white hover:to-cyan-200 transition"
                        >
                            Tôi đã chuyển khoản · Xem đơn hàng
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/*  Order lookup modal — real /api/tra-cuu-don-hang                           */
/* -------------------------------------------------------------------------- */

interface OrderData {
    code: string;
    customerName: string;
    customerEmail: string;
    amount: number;
    paymentStatus: string;
    fulfillStatus: string;
    statusInfo: { label: string; color: string };
    adminNote: string | null;
    createdAt: string;
    timeline: { label: string; time: string | null; done: boolean }[];
    credentialText: string | null;
}

const statusColors: Record<string, string> = {
    green: "bg-emerald-400/15 text-emerald-300",
    orange: "bg-amber-400/15 text-amber-300",
    blue: "bg-sky-400/15 text-sky-300",
    red: "bg-rose-400/15 text-rose-300",
    gray: "bg-slate-400/15 text-slate-300",
};

function LookupModal() {
    const { lookupOpen, lookupCode, closeLookup, showToast } = useZenin();
    const config = useSiteConfig();
    const [code, setCode] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [order, setOrder] = useState<OrderData | null>(null);

    const search = async (value: string) => {
        const c = value.trim();
        if (!c) return;
        setLoading(true);
        setError("");
        setOrder(null);
        try {
            const res = await fetch(`/api/tra-cuu-don-hang?code=${encodeURIComponent(c)}`);
            const data = await res.json();
            if (!res.ok) setError(data.error || "Không tìm thấy đơn hàng.");
            else setOrder(data.order);
        } catch {
            setError("Lỗi kết nối. Vui lòng thử lại.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!lookupOpen) return;
        setCode(lookupCode);
        setOrder(null);
        setError("");
        if (lookupCode) search(lookupCode);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [lookupOpen, lookupCode]);

    if (!lookupOpen) return null;

    const fmt = (d: string | null) => (d ? new Date(d).toLocaleString("vi-VN") : "");

    return (
        <div className={modalShell} onClick={closeLookup}>
            <div
                className="zenin-glass zenin-scroll rounded-3xl w-full max-w-md p-6 sm:p-8 relative max-h-[92vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                <button onClick={closeLookup} aria-label="Đóng" className={closeBtn}>
                    ✕
                </button>
                <span className="font-mono text-xs text-cyan-300 uppercase tracking-widest">Hệ thống tự động</span>
                <h3 className="font-serif text-2xl sm:text-3xl text-white mt-1 mb-2">Tra cứu đơn hàng</h3>
                <p className="text-xs text-slate-400 mb-5">
                    Nhập <strong className="text-slate-200">mã nội dung chuyển khoản</strong> để xem trạng thái đơn.
                </p>

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        search(code);
                    }}
                    className="flex gap-2 mb-5"
                >
                    <input
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        required
                        placeholder="VD: LECH123456..."
                        className="flex-1 min-w-0 px-4 py-2.5 rounded-full bg-void-800 border border-white/15 font-mono text-xs text-white uppercase focus:outline-none focus:border-cyan-300"
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        className="px-5 py-2.5 rounded-full bg-white text-void-950 text-xs font-bold hover:bg-cyan-200 transition disabled:opacity-60"
                    >
                        {loading ? "..." : "Tra cứu"}
                    </button>
                </form>

                {error && (
                    <div className="rounded-2xl bg-rose-500/10 border border-rose-400/25 p-4 text-xs text-rose-300">
                        {error}
                    </div>
                )}

                {order && (
                    <div className="rounded-2xl bg-void-950/90 border border-white/10 p-4 text-xs space-y-3">
                        <div className="flex justify-between items-center gap-2 pb-2.5 border-b border-white/10">
                            <span className="text-slate-400">
                                Mã đơn: <strong className="font-mono text-white">{order.code}</strong>
                            </span>
                            <span
                                className={`px-2.5 py-0.5 rounded-full font-semibold ${
                                    statusColors[order.statusInfo.color] || statusColors.gray
                                }`}
                            >
                                {order.statusInfo.label}
                            </span>
                        </div>

                        <div className="text-slate-300">
                            <div className="font-semibold text-white">{order.customerName}</div>
                            <div className="text-slate-500">{order.customerEmail}</div>
                        </div>

                        <div className="space-y-2.5">
                            {order.timeline.map((s, i) => (
                                <div key={i} className="flex items-start gap-2.5">
                                    <span
                                        className={`mt-0.5 w-2.5 h-2.5 rounded-full shrink-0 ${
                                            s.done ? "bg-cyan-300 shadow-[0_0_10px_#67E8F9]" : "bg-white/15"
                                        }`}
                                    />
                                    <div>
                                        <div className={s.done ? "text-white" : "text-slate-600"}>{s.label}</div>
                                        {s.time && <div className="text-[10px] text-slate-500">{fmt(s.time)}</div>}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {order.credentialText ? (
                            <div className="p-3 rounded-xl bg-cyan-300/[0.06] border border-cyan-300/25">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-cyan-300 font-semibold">Thông tin tài khoản</span>
                                    <button
                                        onClick={async () => {
                                            if (await copyText(order.credentialText!)) showToast("Đã sao chép thông tin tài khoản!");
                                        }}
                                        className="text-slate-300 hover:text-white underline"
                                    >
                                        Sao chép
                                    </button>
                                </div>
                                <textarea
                                    readOnly
                                    value={order.credentialText}
                                    rows={5}
                                    className="w-full bg-void-950 border border-white/10 rounded-lg p-2.5 font-mono text-[11px] text-slate-200 resize-none focus:outline-none"
                                />
                            </div>
                        ) : (
                            order.fulfillStatus !== "DONE" && (
                                <div className="p-3 rounded-xl bg-amber-400/10 border border-amber-400/20 text-amber-300">
                                    Thông tin tài khoản sẽ được gửi sau khi đơn hàng được xử lý.
                                </div>
                            )
                        )}

                        <div className="flex justify-between items-center pt-2.5 border-t border-white/10">
                            <span className="text-slate-500">
                                {fmt(order.createdAt)} ·{" "}
                                {order.paymentStatus === "PAID"
                                    ? "Đã thanh toán"
                                    : order.paymentStatus === "PENDING"
                                      ? "Chờ thanh toán"
                                      : order.paymentStatus}
                            </span>
                            <strong className="font-mono text-cyan-300">{formatVND(order.amount)}</strong>
                        </div>

                        <a
                            href={config.social.zalo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block text-center py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold transition"
                        >
                            Liên hệ hỗ trợ
                        </a>
                    </div>
                )}
            </div>
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/*  Toast + root                                                              */
/* -------------------------------------------------------------------------- */

export default function ZeninModals() {
    const {
        toast,
        closeProduct,
        closeCart,
        closeCheckout,
        closeLookup,
        closeAuth,
        closeDeposit,
        productSlug,
        cartOpen,
        checkout,
        lookupOpen,
        authOpen,
        depositOpen,
    } = useZenin();

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                closeProduct();
                closeCart();
                closeCheckout();
                closeLookup();
                closeAuth();
                closeDeposit();
            }
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [closeProduct, closeCart, closeCheckout, closeLookup, closeAuth, closeDeposit]);

    // lock body scroll when any overlay is open
    useEffect(() => {
        const anyOpen = !!productSlug || cartOpen || !!checkout || lookupOpen || authOpen || depositOpen;
        document.body.style.overflow = anyOpen ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [productSlug, cartOpen, checkout, lookupOpen, authOpen, depositOpen]);

    return (
        <>
            <ProductModal />
            <CartDrawer />
            <CheckoutModal />
            <LookupModal />
            <ZeninAuthModal />
            <ZeninDepositModal />
            <div className="fixed bottom-5 right-5 z-[110] pointer-events-none">
                {toast && (
                    <div className="px-4 py-2.5 rounded-full bg-[#070B12]/95 border border-cyan-300/35 text-xs sm:text-sm text-white shadow-2xl backdrop-blur-xl flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-cyan-300 shrink-0" />
                        <span>{toast}</span>
                    </div>
                )}
            </div>
        </>
    );
}
