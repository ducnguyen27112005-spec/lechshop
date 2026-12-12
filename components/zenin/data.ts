"use client";

import { useEffect, useState } from "react";
import { CompactProduct } from "@/content/products";
import {
    getProductsConfig,
    fetchProductsConfig,
    fetchPriceMultipliers,
    getPlansForProductConfig,
} from "@/lib/product-config";
import { getPlansForProduct } from "@/content/productPlans";
import { categoryMap } from "@/lib/categories";
import { services } from "@/data/services";
import { getDeterministicSoldCount } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export interface ZPlan {
    id: string;
    label: string;
    price: number;
    originalPrice?: number;
    description?: string;
    discount?: number;
    bonus?: string;
    inStock?: boolean;
}

export interface ZProduct {
    id: string;
    slug: string;
    name: string;
    category: string; // display label
    price: number; // lowest price (0 = contact)
    priceText: string;
    originalPriceText?: string;
    soldCount: number;
    image: string;
    desc: string;
    kind: "premium" | "social";
    discountPercent: number | null;
}

export const SOCIAL_CATEGORY = "Dịch vụ Mạng Xã Hội";
export const ALL_CATEGORY = "Tất cả";

export const formatVND = (n: number) => Math.round(n).toLocaleString("vi-VN") + "đ";

const toNumber = (s?: string) => (s ? parseInt(s.replace(/\D/g, ""), 10) || 0 : 0);

function prettyCategory(raw?: string): string {
    if (!raw) return "Khác";
    const lower = raw.toLocaleLowerCase("vi-VN");
    return lower.charAt(0).toLocaleUpperCase("vi-VN") + lower.slice(1);
}

/* -------------------------------------------------------------------------- */
/*  Catalog loading (same sources as the previous ProductSections)            */
/* -------------------------------------------------------------------------- */

function getLocalProducts(): CompactProduct[] {
    const config = getProductsConfig(true);
    return config.products.map((p) => {
        const lowestPrice = p.plans.length > 0 ? Math.min(...p.plans.map((pl) => pl.price)) : 0;
        return {
            id: p.id,
            slug: p.slug,
            title: `Tài khoản ${p.name}`,
            category:
                (p.category && categoryMap[p.category]?.title?.toUpperCase()) ||
                p.category?.toUpperCase() ||
                "",
            bullets: [p.shortDesc],
            startingPrice: lowestPrice > 0 ? `${lowestPrice.toLocaleString("vi-VN")}đ` : "Liên hệ",
            originalPrice: p.originalPrice || undefined,
            soldCount: `${getDeterministicSoldCount(p.slug, p.category)}`,
            image: p.image,
        };
    });
}

function toZProduct(p: CompactProduct): ZProduct {
    const price = toNumber(p.startingPrice);
    const orig = toNumber(p.originalPrice);
    return {
        id: p.id,
        slug: p.slug,
        name: p.title,
        category: prettyCategory(p.category),
        price,
        priceText: price > 0 ? formatVND(price) : "Liên hệ",
        originalPriceText: orig > price && price > 0 ? formatVND(orig) : undefined,
        soldCount: parseInt(p.soldCount || "0", 10) || 0,
        image: p.image,
        desc: p.bullets?.[0] || "Tài khoản chính hãng, giao tự động, bảo hành 1 đổi 1.",
        kind: "premium",
        discountPercent: orig > price && price > 0 ? Math.round(((orig - price) / orig) * 100) : null,
    };
}

function getSocialProducts(): ZProduct[] {
    return services.map((s: any) => ({
        id: `social-${s.slug}`,
        slug: s.slug,
        name: s.title,
        category: SOCIAL_CATEGORY,
        price: 0,
        priceText: "Xem bảng giá",
        soldCount: getDeterministicSoldCount(s.slug, "mxh"),
        image: s.image || "/images/social-service.jpg",
        desc: "Tăng trưởng tự nhiên, an toàn — bảo hành dài hạn. Chỉ cần đường dẫn công khai.",
        kind: "social" as const,
        discountPercent: null,
    }));
}

export function useCatalog() {
    const [premium, setPremium] = useState<ZProduct[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let alive = true;

        const load = async () => {
            try {
                await Promise.all([fetchProductsConfig(), fetchPriceMultipliers()]);
                const { fetchThatimProducts, mapThatimToCompactProducts } = await import("@/lib/api/thatim");
                const apiProducts = await fetchThatimProducts();

                const local = getLocalProducts();
                let merged: CompactProduct[] = local;
                if (apiProducts && apiProducts.length > 0) {
                    const api = mapThatimToCompactProducts(apiProducts);
                    if (api.length > 0) {
                        const apiSlugs = new Set(api.map((p) => p.slug));
                        merged = [...local.filter((p) => !apiSlugs.has(p.slug)), ...api];
                    }
                }
                if (alive) setPremium(merged.map(toZProduct));
            } catch (err) {
                console.error("Lỗi khi tải danh mục sản phẩm:", err);
                if (alive) setPremium(getLocalProducts().map(toZProduct));
            } finally {
                if (alive) setLoading(false);
            }
        };

        load();

        const onUpdate = () => {
            getLocalProducts();
            load();
        };
        window.addEventListener("products-config-updated", onUpdate);
        return () => {
            alive = false;
            window.removeEventListener("products-config-updated", onUpdate);
        };
    }, []);

    const social = getSocialProducts();
    return { products: [...premium, ...social], loading, premiumCount: premium.length };
}

/* -------------------------------------------------------------------------- */
/*  Plans for the product modal (mirrors ProductDetailClientLoader logic)     */
/* -------------------------------------------------------------------------- */

export interface ProductDetail {
    name: string;
    image: string;
    desc: string;
    plans: ZPlan[];
}

export async function loadProductDetail(slug: string): Promise<ProductDetail | null> {
    // 1. Thatim API (primary)
    try {
        const { fetchThatimProducts } = await import("@/lib/api/thatim");
        const apiProducts = await fetchThatimProducts();
        const apiProduct = apiProducts?.find((p) => p.slug === slug);
        if (apiProduct) {
            let plans: ZPlan[] = [];
            const valid = (apiProduct.time_data || []).filter((td) => td.is_active !== false);

            if (valid.length > 0) {
                const isUnitDays = valid.some((td) => td.cycle > 48 || [7, 14, 84].includes(td.cycle));
                const formatCycle = (cycle: number) => {
                    if (isUnitDays) {
                        if (cycle === 720) return "2 Năm";
                        if (cycle === 360) return "1 Năm";
                        if (cycle === 180) return "6 Tháng";
                        if (cycle === 84 || cycle === 90) return "3 Tháng";
                        if (cycle === 24 || cycle === 30) return "1 Tháng";
                        if (cycle >= 360) return `${Math.floor(cycle / 360)} Năm`;
                        if (cycle >= 30) return `${Math.floor(cycle / 30)} Tháng`;
                        return `${cycle} Ngày`;
                    }
                    return cycle >= 12 && cycle % 12 === 0 ? `${cycle / 12} Năm` : `${cycle} Tháng`;
                };
                plans = valid.map((td, i) => {
                    let orig: number | undefined;
                    if (td.discount && td.discount < 0) {
                        orig = Math.round(td.price / (1 - Math.abs(td.discount) / 100));
                    }
                    return {
                        id: `api_plan_${td.cycle_id || td.option_id || td.cycle || i}`,
                        label: formatCycle(td.cycle),
                        price: td.price,
                        originalPrice: orig,
                        description: td.note,
                        inStock: true,
                    };
                });
            } else {
                plans = [
                    {
                        id: "api_plan_default",
                        label: "Gói tiêu chuẩn",
                        price: Number(apiProduct.price) || 0,
                        inStock: true,
                    },
                ];
            }

            const src = apiProduct.thumbnail || apiProduct.image;
            return {
                name: apiProduct.name,
                image: src?.startsWith("http") ? src : `https://thatim.vn${src}`,
                desc: apiProduct.note || apiProduct.desc || "Tài khoản chất lượng cao",
                plans,
            };
        }
    } catch (e) {
        console.error("Thatim detail error:", e);
    }

    // 2. Local admin config / static plans
    try {
        await Promise.all([fetchProductsConfig(), fetchPriceMultipliers()]);
        const configPlans = getPlansForProductConfig(slug, true);
        const { getProductBySlug } = await import("@/lib/product-config");
        const cfg = getProductBySlug(slug, true);
        const plans: ZPlan[] =
            configPlans.length > 0 ? configPlans : getPlansForProduct(slug, 0).map((p) => ({ ...p }));
        if (!cfg && plans.length === 0) return null;
        return {
            name: cfg?.name || slug,
            image: cfg?.image || "/images/placeholder.jpg",
            desc: cfg?.shortDesc || "Tài khoản chính hãng, bảo hành 1 đổi 1.",
            plans,
        };
    } catch (e) {
        console.error("Local detail error:", e);
        return null;
    }
}
