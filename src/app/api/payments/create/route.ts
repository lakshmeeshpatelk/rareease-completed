import { NextRequest, NextResponse } from 'next/server';
import { razorpay } from '@/lib/razorpay';
import { createAdminClient } from '@/lib/supabaseAdmin';

interface OrderItemInput {
  productId: string;
  variantId: string;
  quantity: number;
  price: number;
}

export async function POST(req: NextRequest) {
  try {
    const { items, shippingAddress, amount, couponCode, paymentMethod } =
      await req.json();

    const supabase = createAdminClient();

    // Validate coupon if provided
    let discountAmount = 0;
    if (couponCode) {
      const { data: coupon } = await supabase
        .from('coupons')
        .select('*')
        .eq('code', couponCode.toUpperCase())
        .eq('active', true)
        .single();
      if (coupon) {
        discountAmount = coupon.type === 'percent'
          ? Math.round(amount * coupon.value / 100)
          : Math.min(coupon.value, amount);
      }
    }

    const shipping = (amount - discountAmount) >= 1499 ? 0 : 99;
    const total = amount - discountAmount + shipping;

    // Create Razorpay order for online payments
    let razorpayOrderId: string | undefined;
    if (paymentMethod === 'online') {
      if (!razorpay) {
        return NextResponse.json(
          { error: 'Payments not configured yet' },
          { status: 503 }
        );
      }
      const rzpOrder = await razorpay.orders.create({
        amount: total * 100,
        currency: 'INR',
        receipt: `re_${Date.now()}`,
      });
      razorpayOrderId = rzpOrder.id as string;
    }

    // Save order to Supabase
    const orderId = `RE${Date.now().toString().slice(-6)}`;
    const { error: orderError } = await supabase
      .from('orders')
      .insert({
        id: orderId,
        status: 'pending',
        payment_status: 'pending',
        payment_method: paymentMethod,
        razorpay_order_id: razorpayOrderId,
        coupon_code: couponCode || null,
        discount_amount: discountAmount,
        subtotal: amount,
        shipping,
        total,
        shipping_address: shippingAddress,
      });

    if (orderError) throw orderError;

    // Save order items
    await supabase.from('order_items').insert(
      items.map((item: OrderItemInput) => ({
        order_id: orderId,
        product_id: item.productId,
        variant_id: item.variantId,
        quantity: item.quantity,
        price: item.price,
      }))
    );

    // NOTE: Inventory is decremented and coupon usage is incremented in
    // /api/payments/verify (online) or here for COD after order confirmation.
    if (paymentMethod === 'cod') {
      for (const item of items) {
        await supabase.rpc('decrement_inventory', {
          p_variant_id: item.variantId,
          p_qty: item.quantity,
        });
      }
      if (couponCode) {
        await supabase.rpc('increment_coupon_usage', { p_code: couponCode });
      }
      // Mark COD orders as confirmed immediately
      await supabase
        .from('orders')
        .update({ status: 'processing' })
        .eq('id', orderId);
    }

    return NextResponse.json({ orderId, razorpayOrderId });
  } catch (err) {
    console.error('[payments/create]', err);
    const msg = err instanceof Error ? err.message : 'Internal server error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}