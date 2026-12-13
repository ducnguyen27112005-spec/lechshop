import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import prisma from "@/lib/db";

const PAYPAL_RATE = 26075;
const CRYPTO_RATE = 26000;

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

function generateOrderCode(): string {
    const ts = Date.now().toString(36).toUpperCase().slice(-5);
    const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `LECH${ts}${rand}`;
}

async function createPayPalOrder(orderCode: string, usdAmount: number, baseUrl: string) {
    const clientId = process.env.PAYPAL_CLIENT_ID;
    const secret = process.env.PAYPAL_SECRET;
    const mode = (process.env.PAYPAL_MODE || "sandbox").toLowerCase();
    const apiBase = mode === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";

    if (!clientId || !secret) {
        throw new Error("Thiếu cấu hình PAYPAL_CLIENT_ID hoặc PAYPAL_SECRET trên server.");
    }

    const authRes = await fetch(`${apiBase}/v1/oauth2/token`, {
        method: "POST",
        headers: {
            Authorization: `Basic ${Buffer.from(`${clientId}:${secret}`).toString("base64")}`,
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: "grant_type=client_credentials",
    });

    if (!authRes.ok) {
        throw new Error("Không thể xác thực với PayPal API.");
    }
    const { access_token } = await authRes.json();

    const orderRes = await fetch(`${apiBase}/v2/checkout/orders`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${access_token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            intent: "CAPTURE",
            purchase_units: [
                {
                    reference_id: orderCode,
                    custom_id: orderCode,
                    description: `LECHSHOP Wallet Top-up (${orderCode})`,
                    amount: {
                        currency_code: "USD",
                        value: usdAmount.toFixed(2),
                    },
                },
            ],
            application_context: {
                brand_name: "LECHSHOP",
                user_action: "PAY_NOW",
                return_url: `${baseUrl}/?deposit=success&order=${orderCode}`,
                cancel_url: `${baseUrl}/?deposit=cancelled&order=${orderCode}`,
            },
        }),
    });

    const orderData = await orderRes.json();
    if (!orderRes.ok) {
        throw new Error(orderData?.message || "Tạo đơn PayPal thất bại.");
    }

    const approveLink = (orderData.links as Array<{ rel: string; href: string }> | undefined)?.find(
        (l) => l.rel === "approve"
    )?.href;

    if (!approveLink) {
        throw new Error("PayPal không trả về đường dẫn thanh toán.");
    }

    return { externalId: orderData.id as string, approveUrl: approveLink };
}

async function createCryptoInvoice(orderCode: string, usdAmount: number, network: "TRC20" | "BEP20", baseUrl: string) {
    const merchantId = process.env.CRYPTO_MERCHANT_ID;
    const apiKey = process.env.CRYPTO_API_KEY;
    const provider = (process.env.CRYPTO_PROVIDER || "cryptomus").toLowerCase();

    if (!apiKey || (provider === "cryptomus" && !merchantId)) {
        throw new Error("Thiếu cấu hình CRYPTO_MERCHANT_ID hoặc CRYPTO_API_KEY trên server.");
    }

    const mappedNetwork = network === "BEP20" ? "bsc" : "tron";

    if (provider === "nowpayments") {
        const payCurrency = network === "BEP20" ? "usdtbsc" : "usdttrc20";
        const res = await fetch("https://api.nowpayments.io/v1/payment", {
            method: "POST",
            headers: {
                "x-api-key": apiKey,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                price_amount: usdAmount,
                price_currency: "usd",
                pay_currency: payCurrency,
                order_id: orderCode,
                order_description: `LECHSHOP Top-up ${orderCode}`,
                ipn_callback_url: `${baseUrl}/api/webhooks/crypto`,
            }),
        });
        const data = await res.json();
        if (!res.ok || !data.pay_address) {
            throw new Error(data?.message || "Tạo hóa đơn Crypto (NOWPayments) thất bại.");
        }
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(
            data.pay_address
        )}`;
        return {
            externalId: String(data.payment_id || orderCode),
            walletAddress: data.pay_address as string,
            payAmount: Number(data.pay_amount || usdAmount),
            qrUrl,
        };
    }

    // Default: Cryptomus API
    const payloadObj = {
        amount: usdAmount.toFixed(2),
        currency: "USD",
        order_id: orderCode,
        network: mappedNetwork,
        to_currency: "USDT",
        url_callback: `${baseUrl}/api/webhooks/crypto`,
        url_return: `${baseUrl}/?deposit=success&order=${orderCode}`,
        lifetime: 900,
    };
    const bodyStr = JSON.stringify(payloadObj);
    const sign = crypto
        .createHash("md5")
        .update(Buffer.from(bodyStr).toString("base64") + apiKey)
        .digest("hex");

    const res = await fetch("https://api.cryptomus.com/v1/payment", {
        method: "POST",
        headers: {
            merchant: merchantId || "",
            sign,
            "Content-Type": "application/json",
        },
        body: bodyStr,
    });
    const data = await res.json();
    const result = data?.result;
    if (!res.ok || !result?.address) {
        throw new Error(data?.message || "Tạo hóa đơn Crypto (Cryptomus) thất bại.");
    }

    return {
        externalId: result.uuid as string,
        walletAddress: result.address as string,
        payAmount: Number(result.payer_amount || usdAmount),
        qrUrl:
            (result.address_qr_code as string) ||
            `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(result.address)}`,
    };
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const gateway = String(body.gateway || "").toLowerCase();
        const amount = Number(body.amount);
        const network = body.network === "BEP20" ? "BEP20" : "TRC20";
        const userId = body.userId ? String(body.userId) : null;
        const userPhone = body.userPhone ? String(body.userPhone) : null;
        const promoCode = body.promoCode ? String(body.promoCode).trim().toUpperCase() : null;

        if (!["bank", "paypal", "crypto"].includes(gateway)) {
            return NextResponse.json({ error: "Cổng thanh toán không hợp lệ." }, { status: 400 });
        }

        const orderCode = generateOrderCode();
        const baseUrl =
            process.env.NEXT_PUBLIC_SITE_URL ||
            req.headers.get("origin") ||
            "https://www.lechshop.com";

        if (gateway === "bank") {
            if (!Number.isFinite(amount) || amount < 20000 || amount > 1000000000) {
                return NextResponse.json({ error: "Số tiền nạp ngân hàng phải từ 20.000đ đến 1.000.000.000đ." }, { status: 400 });
            }
            const amountVnd = Math.round(amount);
            const bonusPercent = getBankBonusPercent(amountVnd);
            const bonusVnd = Math.floor((amountVnd * bonusPercent) / 100);
            const totalVnd = amountVnd + bonusVnd;

            const bankId = process.env.NEXT_PUBLIC_BANK_ID || "BIDV";
            const accountNo = process.env.NEXT_PUBLIC_BANK_ACCOUNT || "467116771167";
            const accountOwner = process.env.NEXT_PUBLIC_BANK_OWNER || "NGUYEN MINH DUC";
            const qrUrl = `https://img.vietqr.io/image/${bankId}-${accountNo}-compact2.png?addInfo=${encodeURIComponent(
                orderCode
            )}&amount=${amountVnd}`;

            await prisma.depositOrder.create({
                data: {
                    orderCode,
                    userId,
                    userPhone,
                    gateway: "BANK",
                    amountOriginal: amountVnd,
                    currency: "VND",
                    amountVnd,
                    bonusPercent,
                    bonusVnd,
                    totalVnd,
                    promoCode,
                    status: "PENDING",
                    qrUrl,
                },
            });

            return NextResponse.json({
                orderCode,
                gateway: "BANK",
                bankId,
                accountNo,
                accountOwner,
                amountVnd,
                bonusPercent,
                bonusVnd,
                totalVnd,
                qrUrl,
            });
        }

        if (!Number.isFinite(amount) || amount < 5 || amount > 1000) {
            return NextResponse.json({ error: "Số tiền nạp USD phải từ $5 đến $1,000." }, { status: 400 });
        }

        if (gateway === "paypal") {
            const amountVnd = Math.round(amount * PAYPAL_RATE);
            const bonusPercent = getUsdBonusPercent(amount);
            const bonusVnd = Math.floor((amountVnd * bonusPercent) / 100);
            const totalVnd = amountVnd + bonusVnd;

            const { externalId, approveUrl } = await createPayPalOrder(orderCode, amount, baseUrl);

            await prisma.depositOrder.create({
                data: {
                    orderCode,
                    userId,
                    userPhone,
                    gateway: "PAYPAL",
                    amountOriginal: amount,
                    currency: "USD",
                    amountVnd,
                    bonusPercent,
                    bonusVnd,
                    totalVnd,
                    promoCode,
                    status: "PENDING",
                    externalId,
                    payUrl: approveUrl,
                },
            });

            return NextResponse.json({
                orderCode,
                gateway: "PAYPAL",
                approveUrl,
                amountUsd: amount,
                totalVnd,
            });
        }

        // Crypto (USDT TRC20 / BEP20)
        const amountVnd = Math.round(amount * CRYPTO_RATE);
        const bonusPercent = getUsdBonusPercent(amount);
        const bonusVnd = Math.floor((amountVnd * bonusPercent) / 100);
        const totalVnd = amountVnd + bonusVnd;

        const { externalId, walletAddress, payAmount, qrUrl } = await createCryptoInvoice(
            orderCode,
            amount,
            network,
            baseUrl
        );

        await prisma.depositOrder.create({
            data: {
                orderCode,
                userId,
                userPhone,
                gateway: "CRYPTO",
                network,
                amountOriginal: amount,
                currency: "USD",
                amountVnd,
                bonusPercent,
                bonusVnd,
                totalVnd,
                promoCode,
                status: "PENDING",
                externalId,
                walletAddress,
                qrUrl,
            },
        });

        return NextResponse.json({
            orderCode,
            gateway: "CRYPTO",
            network,
            walletAddress,
            payAmount,
            qrUrl,
            totalVnd,
        });
    } catch (err) {
        const message = err instanceof Error ? err.message : "Lỗi tạo lệnh nạp tiền.";
        console.error("[deposit/create]", err);
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
