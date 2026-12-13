import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import prisma from "@/lib/db";

// POST /api/webhooks/crypto (Cryptomus / NOWPayments)
export async function POST(req: NextRequest) {
    try {
        const rawBody = await req.text();
        const body = JSON.parse(rawBody);
        const provider = (process.env.CRYPTO_PROVIDER || "cryptomus").toLowerCase();
        const apiKey = process.env.CRYPTO_API_KEY || "";

        if (provider === "nowpayments") {
            const ipnSecret = process.env.NOWPAYMENTS_IPN_SECRET || apiKey;
            const sig = req.headers.get("x-nowpayments-sig") || "";
            if (ipnSecret && sig) {
                const sorted = JSON.stringify(
                    Object.keys(body)
                        .sort()
                        .reduce((acc: Record<string, unknown>, k) => {
                            acc[k] = body[k];
                            return acc;
                        }, {})
                );
                const hmac = crypto.createHmac("sha512", ipnSecret).update(sorted).digest("hex");
                if (hmac !== sig) {
                    return NextResponse.json({ error: "Invalid NOWPayments signature" }, { status: 401 });
                }
            }
            const status = String(body.payment_status || "").toLowerCase();
            if (!["finished", "confirmed"].includes(status)) {
                return NextResponse.json({ success: true, ignored: status });
            }
        } else {
            // Cryptomus signature verification
            if (apiKey && body.sign) {
                const { sign, ...rest } = body;
                const expected = crypto
                    .createHash("md5")
                    .update(Buffer.from(JSON.stringify(rest)).toString("base64") + apiKey)
                    .digest("hex");
                if (expected !== sign) {
                    return NextResponse.json({ error: "Invalid Cryptomus signature" }, { status: 401 });
                }
            }
            const status = String(body.status || "").toLowerCase();
            if (!["paid", "paid_over"].includes(status)) {
                return NextResponse.json({ success: true, ignored: status });
            }
        }

        const orderCode = String(body.order_id || "");
        if (!orderCode) {
            return NextResponse.json({ success: true, ignored: "no_order_code" });
        }

        const result = await prisma.$transaction(async (tx) => {
            const order = await tx.depositOrder.findUnique({ where: { orderCode } });
            if (!order) return { status: "not_found" };
            if (order.status !== "PENDING") return { status: "already_processed" };

            await tx.depositOrder.update({
                where: { id: order.id },
                data: { status: "SUCCESS" },
            });

            if (order.userId) {
                await tx.affiliateUser.update({
                    where: { id: order.userId },
                    data: { balance: { increment: order.totalVnd } },
                });
            }

            return { status: "credited", orderCode, totalVnd: order.totalVnd };
        });

        return NextResponse.json({ success: true, ...result });
    } catch (err) {
        console.error("[webhooks/crypto]", err);
        return NextResponse.json({ error: "Webhook error" }, { status: 500 });
    }
}
