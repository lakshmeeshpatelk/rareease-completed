import { NextRequest, NextResponse } from 'next/server';
import { verifyWebhookSignature } from '@/lib/razorpay';
import { createAdminClient } from '@/lib/supabaseAdmin';

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-razorpay-signature') ?? '';

    if (!verifyWebhookSignature(rawBody, signature)) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const event = JSON.parse(rawBody) as {
      event: string;
      payload?: {
        payment?: { entity?: { order_id?: string; id?: string } };
        order?:   { entity?: { id?: string; receipt?: string } };
      };
    };

    const supabase = createAdminClient();

    if (event.event === 'payment.captured') {
      const razorpayOrderId  = event.payload?.payment?.entity?.order_id;
      const razorpayPaymentId = event.payload?.payment?.entity?.id;
      if (razorpayOrderId) {
        await supabase
          .from('orders')
          .update({ payment_status: 'paid', status: 'processing', razorpay_payment_id: razorpayPaymentId })
          .eq('razorpay_order_id', razorpayOrderId);
      }
    }

    if (event.event === 'payment.failed') {
      const razorpayOrderId = event.payload?.payment?.entity?.order_id;
      if (razorpayOrderId) {
        await supabase
          .from('orders')
          .update({ payment_status: 'failed' })
          .eq('razorpay_order_id', razorpayOrderId);
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error('[webhook]', err);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
