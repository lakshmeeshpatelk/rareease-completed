'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useCartStore } from '@/store/cartStore';
import { useUIStore } from '@/store/uiStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useProductsStore } from '@/store/productsStore';
import { formatPrice } from '@/lib/utils';
import { PRODUCT_PHOTO_MAP } from '@/lib/productPhotos';
import { CATEGORIES } from '@/lib/categories';
import type { Product } from '@/types';

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'] as const;

function getInventoryQty(product: Product, variantId: string): number {
  return product.inventory?.find(i => i.variant_id === variantId)?.quantity ?? 0;
}

export default function ProductPageClient({ product }: { product: Product }) {
  const { addItem, openCart } = useCartStore();
  const { addToast, openProductOverlay } = useUIStore();
  const { toggleWithSync, has } = useWishlistStore();
  const { products: allProducts } = useProductsStore();

  const [selectedSize, setSelectedSize] = useState<string>('');
  const [imgIdx, setImgIdx] = useState(0);

  const photos  = PRODUCT_PHOTO_MAP[product.id];
  const images  = photos ? [photos.img, photos.img2].filter(Boolean) as string[] : [];
  const category = CATEGORIES.find(c => c.id === product.category_id);
  const isWishlisted = has(product.id);

  // Related products — same category, different product, from store with fallback
  const related = (allProducts.length > 0 ? allProducts : [])
    .filter(p => p.category_id === product.category_id && p.id !== product.id && p.is_active)
    .slice(0, 4);

  const handleAddToCart = () => {
    if (!selectedSize) { addToast('⚠', 'Please select a size'); return; }
    const variant = product.variants?.find(v => v.size === selectedSize);
    if (!variant) return;
    const qty = getInventoryQty(product, variant.id);
    if (qty === 0) { addToast('✕', 'This size is out of stock'); return; }
    addItem({ productId: product.id, variantId: variant.id, name: product.name, price: product.price, size: selectedSize, quantity: 1, slug: product.slug });
    addToast('✓', `${product.name} (${selectedSize}) added to cart`);
    openCart();
  };

  // JSON-LD structured data
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description ?? product.tagline,
    brand: { '@type': 'Brand', name: 'Rare Ease' },
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'INR',
      availability: product.inventory?.some(i => i.quantity > 0)
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      url: `https://rarease.com/products/${product.slug}`,
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="pp-root">
        {/* ── Navbar strip ─── */}
        <nav className="pp-topbar">
          <Link href="/" className="pp-logo">RARE EASE</Link>
          <div className="pp-breadcrumb">
            <Link href="/">Home</Link>
            <span>›</span>
            {category && <Link href={`/collections/${category.slug}`}>{category.name}</Link>}
            <span>›</span>
            <span>{product.name}</span>
          </div>
          <button className="pp-cart-btn" onClick={openCart}>Cart →</button>
        </nav>

        {/* ── Product layout ─── */}
        <div className="pp-layout">
          {/* Images */}
          <div className="pp-images">
            <div className="pp-main-img">
              {images.length > 0 ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={images[imgIdx]} alt={product.name} />
              ) : (
                <div className="pp-img-placeholder">
                  <span>{product.name.split(' ').map(w => w[0]).join('').slice(0, 2)}</span>
                </div>
              )}
              {product.badge && <div className="pp-badge">{product.badge}</div>}
            </div>
            {images.length > 1 && (
              <div className="pp-thumbs">
                {images.map((src, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={i} src={src} alt={`${product.name} ${i + 1}`}
                    className={`pp-thumb${imgIdx === i ? ' active' : ''}`}
                    onClick={() => setImgIdx(i)} />
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="pp-details">
            {category && <div className="pp-category">{category.name}</div>}
            <h1 className="pp-title">{product.name}</h1>
            {product.tagline && <p className="pp-tagline">{product.tagline}</p>}

            {/* Price */}
            <div className="pp-price-row">
              <span className="pp-price">{formatPrice(product.price)}</span>
              {product.original_price && (
                <>
                  <del className="pp-orig">{formatPrice(product.original_price)}</del>
                  <span className="pp-discount">
                    {Math.round((1 - product.price / product.original_price) * 100)}% off
                  </span>
                </>
              )}
            </div>

            {/* Size selector */}
            <div className="pp-size-section">
              <div className="pp-size-label">
                Size {selectedSize && <span className="pp-size-selected">— {selectedSize}</span>}
              </div>
              <div className="pp-sizes">
                {SIZES.map(s => {
                  const variant = product.variants?.find(v => v.size === s);
                  const qty     = variant ? getInventoryQty(product, variant.id) : 0;
                  const oos     = qty === 0;
                  return (
                    <button key={s}
                      className={`pp-size-btn${selectedSize === s ? ' active' : ''}${oos ? ' oos' : ''}`}
                      onClick={() => !oos && setSelectedSize(s)}
                      disabled={oos}
                      title={oos ? 'Out of stock' : undefined}
                    >
                      {s}
                      {oos && <span className="pp-size-oos-line" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* CTA buttons */}
            <div className="pp-ctas">
              <button className="pp-add-btn" onClick={handleAddToCart}>
                Add to Cart
              </button>
              <button
                className={`pp-wish-btn${isWishlisted ? ' wishlisted' : ''}`}
                onClick={() => toggleWithSync(product.id)}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                {isWishlisted ? '♥' : '♡'}
              </button>
            </div>

            {/* Info strips */}
            <div className="pp-strips">
              <div className="pp-strip">🚚 Free shipping pan India</div>
              <div className="pp-strip">📦 Dispatched within 24 hours</div>
              <div className="pp-strip">🔄 Exchange within 48hrs of delivery</div>
              <div className="pp-strip">🇮🇳 Made in India · 240 GSM min. fabric</div>
            </div>

            {/* Description */}
            {product.description && (
              <div className="pp-desc">
                <div className="pp-desc-title">About this piece</div>
                <p>{product.description}</p>
              </div>
            )}

            {/* View full details */}
            <button
              className="pp-overlay-link"
              onClick={() => openProductOverlay(product)}
            >
              View Size Guide & Reviews ↗
            </button>
          </div>
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <section className="pp-related">
            <div className="pp-related-title">You May Also Like</div>
            <div className="pp-related-grid">
              {related.map(p => {
                const rPhotos = PRODUCT_PHOTO_MAP[p.id];
                return (
                  <Link key={p.id} href={`/products/${p.slug}`} className="pp-related-card">
                    <div className="pp-related-img">
                      {rPhotos ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={rPhotos.img} alt={p.name} />
                      ) : (
                        <div className="pp-related-placeholder">
                          {p.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
                        </div>
                      )}
                    </div>
                    <div className="pp-related-name">{p.name}</div>
                    <div className="pp-related-price">{formatPrice(p.price)}</div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Back to shop */}
        <div className="pp-back">
          <Link href="/#shop">← Back to Shop</Link>
        </div>
      </div>
    </>
  );
}
