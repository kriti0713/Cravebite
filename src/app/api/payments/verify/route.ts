import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import crypto from "crypto";

export async function POST(request: NextRequest) {
  try {
    const {
      orderId, // DB order ID
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    } = await request.json();

    if (!orderId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return NextResponse.json(
        { error: "Missing verification parameters" },
        { status: 400 }
      );
    }

    let isVerified = false;

    // Check if it is a mock order
    if (razorpayOrderId.startsWith("order_mock_")) {
      if (razorpaySignature === "mock_signature") {
        isVerified = true;
      }
    } else {
      // Real Razorpay signature validation
      const secret = process.env.RAZORPAY_KEY_SECRET;
      if (!secret) {
        return NextResponse.json(
          { error: "Razorpay credentials are not configured on the server." },
          { status: 500 }
        );
      }

      const generatedSignature = crypto
        .createHmac("sha256", secret)
        .update(razorpayOrderId + "|" + razorpayPaymentId)
        .digest("hex");

      if (generatedSignature === razorpaySignature) {
        isVerified = true;
      }
    }

    if (isVerified) {
      // Mark transaction as successful: status PREPARING, payment status SUCCESS
      await prisma.order.update({
        where: { id: orderId },
        data: {
          status: "PREPARING",
          paymentStatus: "SUCCESS",
          razorpayPaymentId,
          razorpaySignature,
        },
      });

      return NextResponse.json({
        success: true,
        message: "Payment successfully verified and order placed!",
      });
    } else {
      // Mark transaction as failed
      await prisma.order.update({
        where: { id: orderId },
        data: {
          paymentStatus: "FAILED",
        },
      });

      return NextResponse.json(
        { error: "Payment verification failed. Invalid signature." },
        { status: 400 }
      );
    }
  } catch (error: any) {
    console.error("Verification API error:", error);
    return NextResponse.json(
      { error: error.message || "An error occurred while verifying the payment." },
      { status: 500 }
    );
  }
}
