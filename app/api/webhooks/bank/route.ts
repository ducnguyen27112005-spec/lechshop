import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";

// POST /api/webhooks/bank (SePay)
export async function POST(req: NextRequest) {
    try {
        const expectedKey = process.env.SEPAY_API_KEY;
        if (expectedKey) {
            const authHeader = req.headers.get("authorization") || "";
            const token = authHeader.replace(/^Apikey\s+/i, "").trim();
            if (token !== expectedKey) {
                return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
            }
        }

        const body = await req.json();
        const transferType = String(body.transferType || "in").toLowerCase();
        if (transferType !== "in") {
            return NextResponse.json({ success: true, ignored: "outgoing" });
        }

        const content = `${body.content || ""} ${body.code || ""}`.toUpperCase();
        const match = content.match(/LECH[A-Z0-9]{6,12}/);
        if (!match) {
            return NextResponse.json({ success: true, ignored: "no_order_code" });
        }

        const orderCode = match[0];
        const transferAmount = Number(body.transferAmount || 0);

        const result = await prisma.$transaction(async (tx) => {
            const order = await tx.depositOrder.findUnique({ where: { orderCode } });
            if (!order) return { status: "not_found" };
            if (order.status !== "PENDING") return { status: "already_processed" };
            if (transferAmount < order.amountVnd) return { status: "insufficient_amount" };

            await tx.depositOrder.update({
                where: { id: order.id },
                data: {
                    status: "SUCCESS",
                    externalId: body.id ? String(body.id) : order.externalId,
                },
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
        console.error("[webhooks/bank]", err);
        return NextResponse.json({ error: "Webhook error" }, { status: 500 });
    }
}
