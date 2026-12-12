"use client";

import { createContext, useCallback, useContext, useRef, useState, ReactNode } from "react";
import { CartItem } from "@/types/cart";

export type IntroStage = "logo" | "word" | "fly" | "done";

interface CheckoutState {
    items: CartItem[];
    isBuyNow: boolean;
}

interface ZeninUI {
    // intro choreography
    introStage: IntroStage;
    setIntroStage: (s: IntroStage) => void;
    // product modal
    productSlug: string | null;
    productHint: { name?: string; image?: string } | null;
    openProduct: (slug: string, hint?: { name?: string; image?: string }) => void;
    closeProduct: () => void;
    // cart drawer
    cartOpen: boolean;
    openCart: () => void;
    closeCart: () => void;
    // checkout modal (info form + VietQR)
    checkout: CheckoutState | null;
    openCheckout: (items: CartItem[], isBuyNow: boolean) => void;
    closeCheckout: () => void;
    // order lookup modal
    lookupOpen: boolean;
    lookupCode: string;
    openLookup: (code?: string) => void;
    closeLookup: () => void;
    // toast
    toast: string | null;
    showToast: (msg: string) => void;
    // applied coupon (shared between cart drawer & checkout)
    coupon: AppliedCoupon | null;
    setCoupon: (c: AppliedCoupon | null) => void;
}

export interface AppliedCoupon {
    code: string;
    discountPercent: number;
    maxDiscountAmount: number | null;
}

const Ctx = createContext<ZeninUI | null>(null);

export function ZeninProvider({ children }: { children: ReactNode }) {
    const [introStage, setIntroStage] = useState<IntroStage>("done");
    const [productSlug, setProductSlug] = useState<string | null>(null);
    const [productHint, setProductHint] = useState<{ name?: string; image?: string } | null>(null);
    const [cartOpen, setCartOpen] = useState(false);
    const [checkout, setCheckout] = useState<CheckoutState | null>(null);
    const [lookupOpen, setLookupOpen] = useState(false);
    const [lookupCode, setLookupCode] = useState("");
    const [toast, setToast] = useState<string | null>(null);
    const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const showToast = useCallback((msg: string) => {
        setToast(msg);
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setToast(null), 3200);
    }, []);

    const value: ZeninUI = {
        introStage,
        setIntroStage,
        productSlug,
        productHint,
        openProduct: (slug, hint) => {
            setProductSlug(slug);
            setProductHint(hint || null);
        },
        closeProduct: () => setProductSlug(null),
        cartOpen,
        openCart: () => setCartOpen(true),
        closeCart: () => setCartOpen(false),
        checkout,
        openCheckout: (items, isBuyNow) => {
            setCartOpen(false);
            setProductSlug(null);
            setCheckout({ items, isBuyNow });
        },
        closeCheckout: () => setCheckout(null),
        lookupOpen,
        lookupCode,
        openLookup: (code) => {
            setLookupCode(code || "");
            setLookupOpen(true);
        },
        closeLookup: () => setLookupOpen(false),
        toast,
        showToast,
        coupon,
        setCoupon,
    };

    return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useZenin() {
    const v = useContext(Ctx);
    if (!v) throw new Error("useZenin must be used within ZeninProvider");
    return v;
}
