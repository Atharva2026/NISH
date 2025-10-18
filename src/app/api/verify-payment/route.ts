import crypto from "crypto";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(req: Request) {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, registrationId } = await req.json();

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !registrationId) {
    return NextResponse.json({ error: "Missing payment details" }, { status: 400 });
  }

  const secret = process.env.RAZORPAY_KEY_SECRET!;
  const hmac = crypto
    .createHmac("sha256", secret)
    .update(razorpay_order_id + "|" + razorpay_payment_id)
    .digest("hex");

  if (hmac !== razorpay_signature) {
    console.error("Payment signature verification failed");
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  // Update registration with payment details
  const paymentData = {
    paid: true,
    payment_id: razorpay_payment_id,
    order_id: razorpay_order_id,
    payment_signature: razorpay_signature,
    payment_completed_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  const { error } = await supabaseAdmin
    .from("registrations")
    .update(paymentData)
    .eq("id", registrationId);

  if (error) {
    console.error("Database update error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  console.log("Payment verified and registration updated successfully");
  return NextResponse.json({ 
    success: true, 
    message: "Payment verified and registration completed successfully" 
  });
}
