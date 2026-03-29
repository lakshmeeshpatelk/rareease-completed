import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';
import { createAdminClient } from '@/lib/supabaseAdmin';

export async function GET(req: NextRequest) {
  const auth = requireAdmin(req); if (auth) return auth;
  const { data, error } = await createAdminClient()
    .from('products')
    .select('*, variants(id, product_id, size, sku, inventory(id, variant_id, quantity, reserved))')
    .order('created_at', { ascending: true });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data ?? []);
}

export async function POST(req: NextRequest) {
  const auth = requireAdmin(req); if (auth) return auth;
  const { product, variants, inventory } = await req.json();
  const admin = createAdminClient();
  const { error: pErr } = await admin.from('products').upsert(product, { onConflict: 'id' });
  if (pErr) return NextResponse.json({ error: pErr.message }, { status: 500 });
  for (const v of (variants ?? [])) await admin.from('variants').upsert(v, { onConflict: 'id' });
  for (const inv of (inventory ?? [])) await admin.from('inventory').upsert(inv, { onConflict: 'variant_id' });
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: NextRequest) {
  const auth = requireAdmin(req); if (auth) return auth;
  const { id, variantId, quantity, ...fields } = await req.json();
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  const admin = createAdminClient();
  // Inventory update
  if (variantId !== undefined && quantity !== undefined) {
    const { error } = await admin.from('inventory').update({ quantity }).eq('variant_id', variantId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }
  // Product field update — only pass defined fields
  const update: Record<string, unknown> = {};
  for (const key of ['is_active','is_featured','price','original_price','badge','name','tagline','description','category_id'] as const) {
    if ((fields as Record<string, unknown>)[key] !== undefined) update[key] = (fields as Record<string, unknown>)[key];
  }
  if (Object.keys(update).length === 0) return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
  const { error } = await admin.from('products').update(update).eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const auth = requireAdmin(req); if (auth) return auth;
  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  const { error } = await createAdminClient().from('products').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
