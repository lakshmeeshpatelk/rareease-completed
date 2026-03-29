import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createAdminClient } from '@/lib/supabaseAdmin';
import CollectionPageClient from './CollectionPageClient';

// Pages revalidate every 60 s via ISR — no full rebuild needed for new categories
export const revalidate = 60;

interface Props { params: Promise<{ slug: string }> }

// Return empty array on any failure — pages are served via ISR at runtime.
// A crash here would abort the entire Vercel build.
export async function generateStaticParams() {
  try {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from('categories')
      .select('slug')
      .eq('is_active', true);
    return (data ?? []).map(c => ({ slug: c.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const supabase = createAdminClient();
    const { data: cat } = await supabase
      .from('categories').select('*').eq('slug', slug).single();
    if (!cat) return { title: 'Collection Not Found — Rare Ease' };
    return { title: `${cat.name} — Rare Ease`, description: cat.description };
  } catch {
    return { title: 'Collection — Rare Ease' };
  }
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  try {
    const supabase = createAdminClient();

    const { data: category } = await supabase
      .from('categories').select('*').eq('slug', slug).single();
    if (!category) notFound();

    const { data: products } = await supabase
      .from('products')
      .select(`*, media:product_media(*), variants(*, inventory(*))`)
      .eq('category_id', category.id)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    return <CollectionPageClient category={category} products={products ?? []} />;
  } catch {
    notFound();
  }
}
