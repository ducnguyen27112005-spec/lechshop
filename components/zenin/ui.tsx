"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, ReactNode } from "react";
import { CartItem } from "@/types/cart";

export type IntroStage = "logo" | "word" | "fly" | "done";
export type ZeninCurrency = "VND" | "USD";
export type ZeninLanguage = "VI" | "EN";

export interface ZeninUser {
    id: string;
    phone: string;
    fullName: string;
    referralCode?: string;
    balance?: number;
    level?: string;
}

const USD_RATE = 25400;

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
    // currency & language preferences
    currency: ZeninCurrency;
    setCurrency: (c: ZeninCurrency) => void;
    language: ZeninLanguage;
    setLanguage: (l: ZeninLanguage) => void;
    formatPrice: (vndAmount: number) => string;
    // auth modal & member session
    user: ZeninUser | null;
    authOpen: boolean;
    openAuth: () => void;
    closeAuth: () => void;
    setAuthUser: (u: ZeninUser | null) => void;
    logout: () => void;
    // deposit / top-up modal
    depositOpen: boolean;
    openDeposit: () => void;
    closeDeposit: () => void;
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
    const [currency, setCurrencyState] = useState<ZeninCurrency>("VND");
    const [language, setLanguageState] = useState<ZeninLanguage>("VI");
    const [user, setUser] = useState<ZeninUser | null>(null);
    const [authOpen, setAuthOpen] = useState(false);
    const [depositOpen, setDepositOpen] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        try {
            const savedCur = localStorage.getItem("lechshop_currency");
            if (savedCur === "VND" || savedCur === "USD") setCurrencyState(savedCur);
            const savedLang = localStorage.getItem("lechshop_language");
            if (savedLang === "VI" || savedLang === "EN") setLanguageState(savedLang);
            const storedUser = localStorage.getItem("affiliateUser");
            if (storedUser) {
                setUser(JSON.parse(storedUser));
            }
        } catch {
            // ignore storage errors
        }
    }, []);

    const setAuthUser = useCallback((u: ZeninUser | null) => {
        setUser(u);
        try {
            if (u) {
                localStorage.setItem("affiliateUser", JSON.stringify(u));
            } else {
                localStorage.removeItem("affiliateUser");
            }
        } catch {
            // ignore
        }
    }, []);

    const logout = useCallback(() => {
        setAuthUser(null);
    }, [setAuthUser]);

    const setCurrency = useCallback((c: ZeninCurrency) => {
        setCurrencyState(c);
        try {
            localStorage.setItem("lechshop_currency", c);
        } catch {
            // ignore
        }
    }, []);

    const setLanguage = useCallback((l: ZeninLanguage) => {
        setLanguageState(l);
        try {
            localStorage.setItem("lechshop_language", l);
        } catch {
            // ignore
        }
    }, []);

    const formatPrice = useCallback(
        (vndAmount: number) => {
            if (currency === "USD") {
                return "$" + (vndAmount / USD_RATE).toFixed(2);
            }
            return Math.round(vndAmount).toLocaleString("vi-VN") + "đ";
        },
        [currency]
    );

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
        currency,
        setCurrency,
        language,
        setLanguage,
        formatPrice,
        user,
        authOpen,
        openAuth: () => setAuthOpen(true),
        closeAuth: () => setAuthOpen(false),
        setAuthUser,
        logout,
        depositOpen,
        openDeposit: () => setDepositOpen(true),
        closeDeposit: () => setDepositOpen(false),
    };

    return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useZenin() {
    const v = useContext(Ctx);
    if (!v) throw new Error("useZenin must be used within ZeninProvider");
    return v;
}
