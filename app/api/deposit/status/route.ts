import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function GET(req: NextRequest) {
    try {
        const orderCode = req.nextUrl.searchParams.get("orderCode")?.trim();
        if (!orderCode) {
            return NextResponse.json({ error: "Thiếu mã đơn hàng." }, { status: 400 });
        }

        const order = await prisma.depositOrder.findUnique({
            where: { orderCode },
            select: {
                orderCode: true,
                status: true,
                totalVnd: true,
                userId: true,
            },
        });

        if (!order) {
            return NextResponse.json({ error: "Không tìm thấy lệnh nạp." }, { status: 404 });
        }

        let newBalance: number | null = null;
        if (order.status === "SUCCESS" && order.userId) {
            const u = await prisma.affiliateUser.findUnique({
                where: { id: order.userId },
                select: { balance: true },
            });
            newBalance = u?.balance ?? null;
        }

        return NextResponse.json({
            orderCode: order.orderCode,
            status: order.status,
            totalVnd: order.totalVnd,
            newBalance,
        });
    } catch (err) {
        console.error("[deposit/status]", err);
        return NextResponse.json({ error: "Lỗi kiểm tra trạng thái." }, { status: 500 });
    }
}
