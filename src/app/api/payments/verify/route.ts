import { NextRequest, NextResponse } from 'next/server';
import { verifyPaymentSignature } from '@/lib/razorpay';
import { createAdminClient } from '@/lib/supabaseAdmin';

export async function POST(req: NextRequest) {
  try {
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } =
      await req.json();

    const valid = verifyPaymentSignature(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    );

    if (!valid) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const supabase = createAdminClient();

    // Mark order paid
    await supabase
      .from('orders')
      .update({
        payment_status: 'paid',
        status: 'processing',
        razorpay_payment_id: razorpayPaymentId,
      })
      .eq('id', orderId);

    // Fetch order items so we can decrement inventory
    const { data: orderItems } = await supabase
      .from('order_items')
      .select('variant_id, quantity')
      .eq('order_id', orderId);

    if (orderItems && orderItems.length > 0) {
      for (const item of orderItems) {
        await supabase.rpc('decrement_inventory', {
          p_variant_id: item.variant_id,
          p_qty: item.quantity,
        });
      }
    }

    // Increment coupon usage if a coupon was applied
    const { data: order } = await supabase
      .from('orders')
      .select('coupon_code')
      .eq('id', orderId)
      .single();

    if (order?.coupon_code) {
      await supabase.rpc('increment_coupon_usage', { p_code: order.coupon_code });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[payments/verify]', err);
    const msg = err instanceof Error ? err.message : 'Internal server error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}