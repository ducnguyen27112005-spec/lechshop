import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";

// POST /api/webhooks/paypal (PayPal PAYMENT.CAPTURE.COMPLETED)
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const eventType = String(body.event_type || "");

        if (eventType !== "PAYMENT.CAPTURE.COMPLETED") {
            return NextResponse.json({ success: true, ignored: eventType });
        }

        // Optional PayPal webhook signature verification via PayPal API
        const webhookId = process.env.PAYPAL_WEBHOOK_ID;
        const clientId = process.env.PAYPAL_CLIENT_ID;
        const secret = process.env.PAYPAL_SECRET;
        const mode = (process.env.PAYPAL_MODE || "sandbox").toLowerCase();
        const apiBase = mode === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";

        if (webhookId && clientId && secret) {
            const authRes = await fetch(`${apiBase}/v1/oauth2/token`, {
                method: "POST",
                headers: {
                    Authorization: `Basic ${Buffer.from(`${clientId}:${secret}`).toString("base64")}`,
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: "grant_type=client_credentials",
            });
            if (authRes.ok) {
                const { access_token } = await authRes.json();
                const verifyRes = await fetch(`${apiBase}/v1/notifications/verify-webhook-signature`, {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${access_token}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        auth_algo: req.headers.get("paypal-auth-algo"),
                        cert_url: req.headers.get("paypal-cert-url"),
                        transmission_id: req.headers.get("paypal-transmission-id"),
                        transmission_sig: req.headers.get("paypal-transmission-sig"),
                        transmission_time: req.headers.get("paypal-transmission-time"),
                        webhook_id: webhookId,
                        webhook_event: body,
                    }),
                });
                const verifyData = await verifyRes.json();
                if (verifyData.verification_status !== "SUCCESS") {
                    return NextResponse.json({ error: "Invalid PayPal signature" }, { status: 401 });
                }
            }
        }

        const resource = body.resource || {};
        const orderCode =
            resource.custom_id ||
            resource.supplementary_data?.related_ids?.order_id ||
            "";

        if (!orderCode) {
            return NextResponse.json({ success: true, ignored: "no_order_code" });
        }

        const result = await prisma.$transaction(async (tx) => {
            const order =
                (await tx.depositOrder.findUnique({ where: { orderCode } })) ||
                (await tx.depositOrder.findFirst({ where: { externalId: orderCode } }));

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

            return { status: "credited", orderCode: order.orderCode, totalVnd: order.totalVnd };
        });

        return NextResponse.json({ success: true, ...result });
    } catch (err) {
        console.error("[webhooks/paypal]", err);
        return NextResponse.json({ error: "Webhook error" }, { status: 500 });
    }
}
