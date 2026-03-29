import { MetadataRoute } from 'next';
import { CATEGORIES } from '@/lib/categories';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_APP_URL ?? 'https://rareease.com').replace(/\/$/, '');
  const now  = new Date();

  // Fetch live products from Supabase; fall back to empty if unavailable
  let activeProducts: { slug: string }[] = [];
  try {
    const { createAdminClient } = await import('@/lib/supabaseAdmin');
    const admin = createAdminClient();
    const { data } = await admin
      .from('products')
      .select('slug')
      .eq('is_active', true);
    activeProducts = data ?? [];
  } catch {
    // Build-time fallback: use mock slugs if Supabase isn't available
    const { MOCK_PRODUCTS } = await import('@/lib/mockData');
    activeProducts = MOCK_PRODUCTS.filter(p => p.is_active).map(p => ({ slug: p.slug }));
  }

  const productUrls: MetadataRoute.Sitemap = activeProducts.map(p => ({
    url: `${base}/products/${p.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const collectionUrls: MetadataRoute.Sitemap = CATEGORIES.map(c => ({
    url: `${base}/collections/${c.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  return [
    { url: base, lastModified: now, changeFrequency: 'daily', priority: 1 },
    ...collectionUrls,
    ...productUrls,
  ];
}
