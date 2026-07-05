import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { razorpay, isRazorpayConfigured } from "@/lib/razorpay";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in first." },
        { status: 401 }
      );
    }

    const { items, restaurantId, deliveryAddress } = await request.json();

    if (!items || items.length === 0 || !restaurantId || !deliveryAddress) {
      return NextResponse.json(
        { error: "Missing required checkout parameters." },
        { status: 400 }
      );
    }

    const userId = (session.user as any).id;

    // Verify restaurant items & calculate actual total from database to prevent manipulation
    const menuItems = await prisma.menuItem.findMany({
      where: {
        id: { in: items.map((i: any) => i.id) },
        restaurantId,
      },
    });

    if (menuItems.length !== items.length) {
      return NextResponse.json(
        { error: "Some items in your cart do not belong to the restaurant selected." },
        { status: 400 }
      );
    }

    // Calculate subtotal
    let calculatedSubtotal = 0;
    const orderItemsData = items.map((item: any) => {
      const dbItem = menuItems.find((m) => m.id === item.id);
      if (!dbItem) throw new Error("Invalid menu item");
      calculatedSubtotal += dbItem.price * item.quantity;
      return {
        menuItemId: item.id,
        quantity: item.quantity,
        price: dbItem.price,
      };
    });

    const deliveryFee = 40;
    const taxes = Math.round(calculatedSubtotal * 0.05 * 100) / 100; // 5% GST
    const totalAmount = calculatedSubtotal + deliveryFee + taxes;

    // Check configuration
    const isConfigured = isRazorpayConfigured();
    let razorpayOrderId = null;
    let isMock = false;

    if (!isConfigured) {
      // Mock Sandbox Simulator mode
      isMock = true;
      razorpayOrderId = `order_mock_${Math.random().toString(36).substring(2, 15)}`;
    } else {
      // Create real Razorpay order
      try {
        const option = {
          amount: Math.round(totalAmount * 100), // in paise
          currency: "INR",
          receipt: `receipt_order_${Date.now()}`,
        };
        const order = await razorpay.orders.create(option);
        razorpayOrderId = order.id;
      } catch (err: any) {
        console.error("Razorpay order creation error:", err);
        return NextResponse.json(
          { error: "Failed to initialize payment gateway. Please try sandbox simulation." },
          { status: 500 }
        );
      }
    }

    // Insert pending order in SQLite database
    const newOrder = await prisma.order.create({
      data: {
        userId,
        restaurantId,
        totalAmount,
        status: "PENDING",
        deliveryAddress,
        paymentStatus: "PENDING",
        razorpayOrderId,
        orderItems: {
          create: orderItemsData,
        },
      },
    });

    return NextResponse.json({
      success: true,
      orderId: newOrder.id,
      razorpayOrderId,
      amount: totalAmount,
      isMock,
      keyId: process.env.RAZORPAY_KEY_ID || "rzp_test_yourkeyhere",
    });
  } catch (error: any) {
    console.error("Create order API error:", error);
    return NextResponse.json(
      { error: error.message || "An unexpected error occurred during order creation." },
      { status: 500 }
    );
  }
}
