import { Product } from '@/types';

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Deterministic "random" — same variant id always yields same stock qty.
 *  Avoids hydration mismatches and flickering OOS states. */
function seededQty(variantId: string): number {
  let h = 0;
  for (let i = 0; i < variantId.length; i++) {
    h = (Math.imul(31, h) + variantId.charCodeAt(i)) | 0;
  }
  return (Math.abs(h) % 13) + 3; // 3–15
}

function makeVariants(productId: string, prefix: string) {
  return ['S','M','L','XL','XXL'].map((size, i) => ({
    id: `${prefix}-v${i+1}`, product_id: productId,
    size: size as 'S'|'M'|'L'|'XL'|'XXL', sku: `${prefix}-${size}`,
  }));
}
function makeInventory(variants: {id:string}[], oos: number[] = []) {
  return variants.map((v, i) => ({
    id: `inv-${v.id}`, variant_id: v.id,
    quantity: oos.includes(i) ? 0 : seededQty(v.id),
    reserved: 0,
  }));
}
function p(
  id: string, catId: string, name: string, slug: string,
  tagline: string, desc: string, price: number,
  originalPrice?: number | null, badge?: string, featured = false
): Product {
  const variants = makeVariants(id, id);
  return {
    id, category_id: catId, name, slug, tagline, description: desc,
    price, original_price: originalPrice ?? undefined, badge,
    is_featured: featured, is_active: true, created_at: '',
    variants, inventory: makeInventory(variants),
  };
}

// ── GRADIENTS per category ────────────────────────────────────────────────────
export const CAT_GRADIENTS: Record<string, string[]> = {
  'cat-1': [
    'linear-gradient(135deg,#d4cfc8,#c0bab2)',
    'linear-gradient(160deg,#cbc5bd,#b5afa7)',
    'linear-gradient(120deg,#c8c2ba,#bdb7af)',
    'linear-gradient(145deg,#d0cac2,#c5bfb7)',
    'linear-gradient(135deg,#111,#1e1e1e)',
    'linear-gradient(150deg,#c9c3bb,#bcb6ae)',
    'linear-gradient(125deg,#d2cdc5,#c7c1b9)',
  ],
  'cat-2': [
    'linear-gradient(135deg,#e8e0d5,#d5cdc2)',
    'linear-gradient(160deg,#ddd5ca,#cac2b7)',
    'linear-gradient(120deg,#e0d8cd,#d2cac0)',
    'linear-gradient(145deg,#e5ddd2,#d8d0c5)',
    'linear-gradient(135deg,#1a1014,#200f18)',
    'linear-gradient(150deg,#dbd3c8,#cec6bb)',
    'linear-gradient(125deg,#e3dbd0,#d6cec3)',
  ],
  'cat-3': [
    'linear-gradient(135deg,#b8c4b0,#a8b4a0)',
    'linear-gradient(160deg,#bcc8b4,#acb8a4)',
    'linear-gradient(120deg,#c0ccb8,#b0bca8)',
    'linear-gradient(145deg,#b4c0ac,#a4b09c)',
    'linear-gradient(135deg,#0a0a0a,#1a1a1a)',
    'linear-gradient(150deg,#bac6b2,#aab6a2)',
    'linear-gradient(125deg,#bec8b6,#aebaa6)',
  ],
  'cat-4': [
    'linear-gradient(135deg,#c8b8b0,#b8a8a0)',
    'linear-gradient(160deg,#ccbcb4,#bcaca4)',
    'linear-gradient(120deg,#c4b4ac,#b4a49c)',
    'linear-gradient(145deg,#cab8b0,#baa8a0)',
    'linear-gradient(135deg,#14100a,#1e180e)',
    'linear-gradient(150deg,#c6b4ac,#b6a49c)',
    'linear-gradient(125deg,#ccbab2,#bcaaa2)',
  ],
  'cat-5': [
    'linear-gradient(135deg,#b0b8c8,#a0a8b8)',
    'linear-gradient(160deg,#b4bccc,#a4acbc)',
    'linear-gradient(120deg,#b8c0d0,#a8b0c0)',
    'linear-gradient(145deg,#acb4c4,#9ca4b4)',
    'linear-gradient(135deg,#0e0e1a,#18181e)',
    'linear-gradient(150deg,#b2baca,#a2aaba)',
    'linear-gradient(125deg,#b6bece,#a6aebe)',
  ],
  'cat-6': [
    'linear-gradient(135deg,#d4b0b8,#c4a0a8)',
    'linear-gradient(160deg,#d8b4bc,#c8a4ac)',
    'linear-gradient(120deg,#dcb8c0,#cca8b0)',
    'linear-gradient(145deg,#d0acb4,#c09ca4)',
    'linear-gradient(135deg,#1a0a10,#20101a)',
    'linear-gradient(150deg,#d2aeb6,#c29ea6)',
    'linear-gradient(125deg,#d6b2ba,#c6a2aa)',
  ],
};

// ── CATEGORY 1: Men's Oversized T-Shirt ──────────────────────────────────────
const MOS: Product[] = [
  p('mos-01','cat-1','Urban Flux Tee','urban-flux-tee','Where structure meets movement','220GSM enzyme-washed cotton. Drop shoulders, extended hem, ribbed sleeve detail.',2199,2799,'Bestseller',true),
  p('mos-02','cat-1','Raw Hem Tee','raw-hem-tee','Unfinished is intentional','240GSM cotton with raw-cut hem and distressed edges. One-of-a-kind texture.',2299,null,'New'),
  p('mos-03','cat-1','Arch Logo Tee','arch-logo-tee','The logo that speaks first','250GSM premium cotton with arch-print graphic. Boxy silhouette.',2399,2899,'New'),
  p('mos-04','cat-1','Script Drop Tee','script-drop-tee','Words matter, so does the weight','230GSM ring-spun cotton. Handwritten script print front.',2499,null),
  p('mos-05','cat-1','Soft Edge Tee','soft-edge-tee','Edges that do not cut','220GSM combed cotton. Minimal seaming, ultra-soft finish.',2599,3099,'Limited'),
  p('mos-06','cat-1','Block Print Tee','block-print-tee','Heritage meets streetwear','240GSM cotton with hand-block print detail. Each piece slightly unique.',2799,null,'New'),
  p('mos-07','cat-1','Shadow Stripe Tee','shadow-stripe-tee','Subtle power move','230GSM cotton with tonal shadow stripe weave. Understated and rare.',2299,2799),
  p('mos-08','cat-1','Pigment Wash Tee','pigment-wash-tee','Colour that breathes','220GSM pigment-dyed cotton. Each wash unique.',2199,null,'Bestseller'),
  p('mos-09','cat-1','Drop Shoulder Tee','drop-shoulder-tee','Anatomy of cool','240GSM cotton. Extreme drop shoulder, elongated body.',2399,2799),
  p('mos-10','cat-1','Grid Texture Tee','grid-texture-tee','Touch it, feel the difference','250GSM waffle-weave cotton. Grid texture with drop hem.',2599,null,'New'),
  p('mos-11','cat-1','Stone Wash Oversized','stone-wash-oversized','Lived-in from day one','220GSM stone-washed cotton. Pre-shrunk, faded vintage look.',2299,2699,'Bestseller'),
  p('mos-12','cat-1','Reverse Seam Tee','reverse-seam-tee','Construction is the design','240GSM cotton with exposed reverse seams. Deconstructed aesthetic.',2499,null,'Limited'),
  p('mos-13','cat-1','Heavy Boxy Tee','heavy-boxy-tee','For those who own the room','280GSM heavyweight cotton. Ultra-boxy silhouette.',2699,3199,'New'),
  p('mos-14','cat-1','Minimal Logo Tee','minimal-logo-tee','Less is more, always','220GSM cotton. Embossed micro-logo chest placement.',2199,2599),
  p('mos-15','cat-1','Patch Work Tee','patch-work-tee','Art you can wear','240GSM cotton with fabric patch detail. Limited run.',2899,null,'Limited'),
  p('mos-16','cat-1','Washed Black Tee','washed-black-tee','Black that has lived','220GSM acid-washed black cotton. Fades beautifully.',2299,2699,'Bestseller'),
  p('mos-17','cat-1','Contrast Stitch Tee','contrast-stitch-tee','Details that define','230GSM cotton with contrasting thread stitching throughout.',2399,null,'New'),
  p('mos-18','cat-1','Long Body Tee','long-body-tee','Length is the statement','220GSM cotton. Extended 32" body. Pairs with everything.',2199,2599),
  p('mos-19','cat-1','Vintage Print Tee','vintage-print-tee','Nostalgia in GSM','240GSM cotton with distressed vintage print. Retro reissue.',2499,2999),
  p('mos-20','cat-1','Terry Loop Tee','terry-loop-tee','Surface texture premium','260GSM terry loop cotton. Soft, warm, premium.',2699,null,'New'),
  p('mos-21','cat-1','Tonal Tee','tonal-tee','Same colour, different story','230GSM cotton. Tonal print on matching base.',2299,2699,'Bestseller'),
  p('mos-22','cat-1','Side Slit Tee','side-slit-tee','Movement engineered in','220GSM cotton with side slits for ease of movement.',2199,null),
  p('mos-23','cat-1','Crew Essential Tee','crew-essential-tee','The baseline, elevated','240GSM premium crew-neck cotton. Wear daily.',2399,2799),
  p('mos-24','cat-1','Double Layer Tee','double-layer-tee','Two thoughts, one piece','260GSM double-layered cotton mesh. Breathable luxury.',2599,3099,'Limited'),
  p('mos-25','cat-1','Archive Reissue Tee','archive-reissue-tee','From the vault','220GSM reissue of original archive design. Numbered.',3299,null,'Limited'),
];

// ── CATEGORY 2: Women's Oversized T-Shirt ────────────────────────────────────
const WOS: Product[] = [
  p('wos-01','cat-2','Soft Drape Tee','soft-drape-tee','Effortless is a practice','Bias-cut modal tee. Falls perfectly on every body.',2499,2999,'New'),
  p('wos-02','cat-2','Femme Boxy Tee','femme-boxy-tee','Strength in softness','220GSM combed cotton. Relaxed boxy with feminine proportions.',2299,null,'Bestseller'),
  p('wos-03','cat-2','Floral Script Tee','floral-script-tee','Quiet bloom','240GSM cotton. Delicate floral script print, oversized fit.',2399,2799,'New'),
  p('wos-04','cat-2','Linen Blend Tee','linen-blend-tee','Summer in every thread','60% cotton 40% linen. Breathable, drapes naturally.',2699,3199,'Limited'),
  p('wos-05','cat-2','Crop Oversized Tee','crop-oversized-tee','The balance act','220GSM cotton. Cropped at hip, ultra-wide shoulders.',2199,2599),
  p('wos-06','cat-2','Pastel Wash Tee','pastel-wash-tee','Colour that whispers','220GSM pastel-dyed cotton. Gentle hues, heavy feel.',2299,null,'New'),
  p('wos-07','cat-2','Vintage Fade Tee','vintage-fade-tee','Time as a design element','240GSM cotton. Vintage-fade wash, oversized silhouette.',2399,2799,'Bestseller'),
  p('wos-08','cat-2','Slouch Tee','slouch-tee','Intentional ease','220GSM modal-cotton. Exaggerated slouch with raw hem.',2499,null,'New'),
  p('wos-09','cat-2','Pocket Detail Tee','pocket-detail-tee','Small detail, big story','240GSM cotton. Patch pocket with embroidered detail.',2199,2599),
  p('wos-10','cat-2','Tie-Dye Oversized','tie-dye-oversized','No two the same','220GSM cotton. Hand tie-dyed, each piece one-of-a-kind.',2799,3299,'Limited'),
  p('wos-11','cat-2','Sheer Layer Tee','sheer-layer-tee','Light as an intention','Layered sheer cotton. Opaque inner, sheer outer.',2899,null,'Limited'),
  p('wos-12','cat-2','Knotted Hem Tee','knotted-hem-tee','A knot that elevates','220GSM cotton. Side-knotted hem detail.',2199,2499,'Bestseller'),
  p('wos-13','cat-2','Minimal Stitch Tee','minimal-stitch-tee','Silence as design','240GSM cotton. Minimal visible stitching. Clean lines.',2399,2799),
  p('wos-14','cat-2','Wide Neck Tee','wide-neck-tee','Off-shoulder optional','220GSM cotton. Wide boatneck opening.',2299,null,'New'),
  p('wos-15','cat-2','Slub Texture Tee','slub-texture-tee','Natural imperfection','240GSM slub cotton. Organic texture variation.',2499,2899,'New'),
  p('wos-16','cat-2','Cutout Detail Tee','cutout-detail-tee','Architecture in cloth','220GSM cotton. Strategic cutout at shoulder.',2599,null,'Limited'),
  p('wos-17','cat-2','French Terry Tee','french-terry-tee','Luxury at rest','260GSM French terry. Oversized loungewear-inspired.',2799,3299,'Bestseller'),
  p('wos-18','cat-2','Washed White Tee','washed-white-tee','Pure, but lived-in','220GSM enzyme-washed white cotton. Gets better with wear.',2199,2599),
  p('wos-19','cat-2','Ribbed Oversized Tee','ribbed-oversized-tee','Structure through texture','240GSM ribbed cotton. Oversized with natural stretch.',2399,null,'New'),
  p('wos-20','cat-2','Asymmetric Hem Tee','asymmetric-hem-tee','Balance through imbalance','220GSM cotton. Asymmetric curved hem.',2299,2699),
  p('wos-21','cat-2','Embroidery Tee','embroidery-tee','Handcraft elevated','240GSM cotton. Hand-embroidered detail at chest.',2699,3199,'Limited'),
  p('wos-22','cat-2','Contrast Band Tee','contrast-band-tee','Colour blocking done right','220GSM cotton. Contrast hem and cuff bands.',2199,null,'Bestseller'),
  p('wos-23','cat-2','Modal Oversized Tee','modal-oversized-tee','Silk-like feel, cotton soul','220GSM modal-cotton blend. Ultra-soft drape.',2499,2899,'New'),
  p('wos-24','cat-2','Double Hem Tee','double-hem-tee','Twice as considered','240GSM cotton. Double-layered hem detail.',2399,null),
  p('wos-25','cat-2','Essential White Tee','essential-white-tee','The forever piece','220GSM premium white cotton. Wardrobe essential.',2199,2499,'Bestseller'),
];

// ── CATEGORY 3: Men's Sleeveless T-Shirt ─────────────────────────────────────
const MSL: Product[] = [
  p('msl-01','cat-3','Muscle Rib Vest','muscle-rib-vest','Engineered for form','240GSM ribbed cotton. Athletic cut, premium weight.',1899,2299,'New'),
  p('msl-02','cat-3','Raw Edge Tank','raw-edge-tank','Cut and done','220GSM cotton. Raw-cut armholes and hem.',1799,null,'Bestseller'),
  p('msl-03','cat-3','Oversized Vest','oversized-vest','Sleeveless, not shapeless','240GSM cotton. Oversized boxy sleeveless silhouette.',1999,2399,'New'),
  p('msl-04','cat-3','Logo Muscle Tee','logo-muscle-tee','Identity, uncovered','230GSM cotton. Bold logo chest placement.',1899,2199),
  p('msl-05','cat-3','Woven Texture Vest','woven-texture-vest','Visible craft','250GSM woven cotton blend. Textured surface.',2199,2699,'Limited'),
  p('msl-06','cat-3','Drop Armhole Tank','drop-armhole-tank','Air as design element','220GSM cotton. Extreme drop armhole construction.',1799,2099,'Bestseller'),
  p('msl-07','cat-3','Terry Vest','terry-vest','Post-workout premium','260GSM terry cotton. Absorbs, looks good.',2099,null,'New'),
  p('msl-08','cat-3','Pigment Vest','pigment-vest','Your colour, earned','220GSM pigment-dyed cotton vest.',1899,2299),
  p('msl-09','cat-3','Ribbed Tank','ribbed-tank','Form without compromise','240GSM ribbed cotton. Classic athletic tank.',1799,null,'Bestseller'),
  p('msl-10','cat-3','Patch Tank','patch-tank','Art on your torso','220GSM cotton with fabric patch detail.',2099,2499,'Limited'),
  p('msl-11','cat-3','Stone Wash Vest','stone-wash-vest','Pre-faded, pre-loved','220GSM stone-washed cotton vest.',1899,2199,'Bestseller'),
  p('msl-12','cat-3','Elongated Tank','elongated-tank','Length is the point','220GSM cotton. 30" length tank.',1799,2099,'New'),
  p('msl-13','cat-3','Heavy Gauge Vest','heavy-gauge-vest','Premium at every gram','280GSM cotton. Heavy-weight sleeveless.',2299,2799,'New'),
  p('msl-14','cat-3','Minimal Vest','minimal-vest','Nothing extra needed','220GSM cotton. Zero embellishment, pure form.',1799,null),
  p('msl-15','cat-3','Side Seam Vest','side-seam-vest','Seams as accents','230GSM cotton. Exposed side seam construction.',1999,2399,'Limited'),
  p('msl-16','cat-3','Vintage Muscle Tee','vintage-muscle-tee','Throwback silhouette','220GSM cotton. Vintage muscle tee proportions.',1899,2199,'Bestseller'),
  p('msl-17','cat-3','Contrast Stitch Vest','contrast-stitch-vest','Thread as art','230GSM cotton. Visible contrast stitching.',2099,null,'New'),
  p('msl-18','cat-3','Mesh Panel Vest','mesh-panel-vest','Breathe through it','220GSM cotton with mesh panel inserts.',1999,2399),
  p('msl-19','cat-3','Distressed Tank','distressed-tank','Beautifully broken','220GSM cotton. Distressed finish throughout.',1899,2199,'New'),
  p('msl-20','cat-3','Wide Rib Vest','wide-rib-vest','Wide stripe, deep feel','250GSM wide-rib cotton. Heavyweight tank.',2199,null,'Limited'),
  p('msl-21','cat-3','Pocket Muscle Tee','pocket-muscle-tee','Utility in a tank','220GSM cotton with chest pocket detail.',1799,2099,'Bestseller'),
  p('msl-22','cat-3','Crop Vest','crop-vest','Above the waist, above average','220GSM cotton. Cropped at waist.',1899,null,'New'),
  p('msl-23','cat-3','Washed Black Vest','washed-black-vest','Blackest, softest','220GSM acid-washed black cotton vest.',1799,2099),
  p('msl-24','cat-3','Layered Tank','layered-tank','Two becomes one','Double-layered cotton mesh tank.',2099,2499,'Limited'),
  p('msl-25','cat-3','Archive Vest','archive-vest','From the original run','220GSM archive reissue vest. Numbered.',2999,null,'Limited'),
];

// ── CATEGORY 4: Women's Sleeveless T-Shirt ───────────────────────────────────
const WSL: Product[] = [
  p('wsl-01','cat-4','Femme Muscle Tee','femme-muscle-tee','Power in minimalism','220GSM cotton. Fitted muscle tee silhouette.',1899,2299,'New'),
  p('wsl-02','cat-4','Cami Oversized','cami-oversized','Cami spirit, elevated','220GSM cotton. Oversized cami with wide straps.',1799,null,'Bestseller'),
  p('wsl-03','cat-4','Linen Tank','linen-tank','Summer essential','60% cotton 40% linen. Breathable sleeveless.',1999,2399,'New'),
  p('wsl-04','cat-4','Rib Cami Tee','rib-cami-tee','Structure through stretch','240GSM ribbed cotton. Slim but comfortable.',1699,1999),
  p('wsl-05','cat-4','Tie Shoulder Tee','tie-shoulder-tee','Detail at the shoulder','220GSM cotton. Tie detail at shoulder.',1999,2399,'Limited'),
  p('wsl-06','cat-4','Wide Strap Tank','wide-strap-tank','Coverage with character','220GSM cotton. Wide-strap athletic tank.',1799,2099,'Bestseller'),
  p('wsl-07','cat-4','Fitted Rib Tank','fitted-rib-tank','Hug in every thread','240GSM fine-rib cotton. Body-skimming fit.',1899,null,'New'),
  p('wsl-08','cat-4','Asymm Strap Tee','asymm-strap-tee','One is enough','220GSM cotton. Single shoulder strap design.',2099,2499,'Limited'),
  p('wsl-09','cat-4','Washed Cami','washed-cami','Vintage softness','220GSM enzyme-washed cotton cami.',1799,2099,'Bestseller'),
  p('wsl-10','cat-4','Knotted Tank','knotted-tank','Front knot, front runner','220GSM cotton. Front-knotted detail.',1699,null,'New'),
  p('wsl-11','cat-4','Sheer Tank','sheer-tank','Light layers','Lightweight sheer cotton tank. Layer freely.',1999,2299,'Limited'),
  p('wsl-12','cat-4','Terry Cami','terry-cami','Soft like a hug','260GSM terry cotton. Sleeveless lounge.',2099,2499,'New'),
  p('wsl-13','cat-4','Pastel Tank','pastel-tank','Soft as the hue','220GSM pastel-dyed cotton tank.',1799,2099,'Bestseller'),
  p('wsl-14','cat-4','Cutout Tank','cutout-tank','Negative space, positive impact','220GSM cotton. Cutout back detail.',2099,null,'Limited'),
  p('wsl-15','cat-4','Minimal Cami','minimal-cami','Nothing extra needed','220GSM cotton cami. Perfectly proportioned.',1699,1999),
  p('wsl-16','cat-4','Ruched Side Tank','ruched-side-tank','Gathered, not cluttered','220GSM cotton. Side ruching detail.',1899,2199,'New'),
  p('wsl-17','cat-4','Embroidered Cami','embroidered-cami','Tiny detail, big impact','220GSM cotton. Subtle embroidery at neckline.',2199,2699,'Limited'),
  p('wsl-18','cat-4','V-Neck Tank','v-neck-tank','Classic angle, premium feel','240GSM cotton. Deep V-neck tank.',1799,null,'Bestseller'),
  p('wsl-19','cat-4','Modal Cami','modal-cami','Second-skin softness','220GSM modal-cotton. Drapes like water.',1999,2399,'New'),
  p('wsl-20','cat-4','Sports Luxe Tank','sports-luxe-tank','Gym to street','240GSM cotton-spandex. Athletic meets luxury.',2099,2499),
  p('wsl-21','cat-4','Lace Trim Cami','lace-trim-cami','Delicate power','220GSM cotton with lace trim detail.',2299,2799,'Limited'),
  p('wsl-22','cat-4','Crop Tank','crop-tank','Above the rest','220GSM cotton. Cropped at midriff.',1699,1999,'Bestseller'),
  p('wsl-23','cat-4','Colour Block Tank','colour-block-tank','Two tones, one story','220GSM cotton. Colour-blocked construction.',1899,null,'New'),
  p('wsl-24','cat-4','Wide Leg Pairing Tank','wide-leg-tank','Made to match','220GSM cotton. Designed to pair with wide-leg.',1799,2099),
  p('wsl-25','cat-4','Archive Cami','archive-cami','From the original run','220GSM archive reissue cami. Numbered.',2799,null,'Limited'),
];

// ── CATEGORY 5: Men's Combo ───────────────────────────────────────────────────
const MC: Product[] = [
  p('mc-01','cat-5','Block Core Set','block-core-set','Two pieces, infinite possibilities','Heavyweight French terry. Boxy jacket + straight-leg pants.',3099,null,'New'),
  p('mc-02','cat-5','Race Stripe Set','race-stripe-set','Speed is a state of mind','Track-inspired co-ord with contrast piping.',3299,null),
  p('mc-03','cat-5','Urban Flux Set','urban-flux-set','The full look','Matching oversized tee + jogger. 220GSM cotton.',3499,3999,'Bestseller'),
  p('mc-04','cat-5','Archive Two-Piece','archive-two-piece','Limited edition pairing','Matching archive-print shirt + pants.',4299,null,'Limited'),
  p('mc-05','cat-5','Terry Co-Ord','terry-co-ord','Luxury loungewear set','260GSM French terry set. Zip jacket + jogger.',3699,4299,'New'),
  p('mc-06','cat-5','Minimal Set','minimal-set','Less, perfectly paired','220GSM cotton. Minimal tee + relaxed trouser.',3199,3699),
  p('mc-07','cat-5','Woven Stripe Set','woven-stripe-set','Texture meets structure','Woven stripe tee + matching shorts.',2899,null,'New'),
  p('mc-08','cat-5','Pigment Duo','pigment-duo','Washed together','Matching pigment-dyed tee + shorts set.',2999,3499,'Bestseller'),
  p('mc-09','cat-5','Stone Wash Set','stone-wash-set','Pre-aged, pre-matched','Stone-washed co-ord. Jacket + pants.',3499,3999,'New'),
  p('mc-10','cat-5','Drop Hem Set','drop-hem-set','Proportions by design','Extended tee + tapered pants co-ord.',3199,null),
  p('mc-11','cat-5','Heavyweight Duo','heavyweight-duo','Double the GSM','280GSM heavy tee + pants. Winter-ready.',3699,4299,'Limited'),
  p('mc-12','cat-5','Vacation Set','vacation-set','Holiday in a hanger','Linen-cotton shirt + shorts. Travel-perfect.',3299,3799,'New'),
  p('mc-13','cat-5','Print Co-Ord','print-co-ord','Head to toe statement','All-over print matching set.',3499,null,'New'),
  p('mc-14','cat-5','Tonal Set','tonal-set','Same shade, different pieces','Tonal two-piece in matching cotton.',3099,3599,'Bestseller'),
  p('mc-15','cat-5','Cargo Co-Ord','cargo-co-ord','Utility dressed up','Cargo-pocket pants + matching jacket.',3799,4299,'New'),
  p('mc-16','cat-5','Ribbed Set','ribbed-set','Texture throughout','Matching ribbed knit tee + pants.',3199,null,'Limited'),
  p('mc-17','cat-5','Oversized Duo','oversized-duo','Double the ease','Matching oversized tee + wide-leg pants.',3299,3799),
  p('mc-18','cat-5','Sport Luxe Set','sport-luxe-set','Gym-to-street','Athletic-inspired matching set. Premium.',3499,3999,'New'),
  p('mc-19','cat-5','Vintage Duo','vintage-duo','Nostalgia in a set','Vintage-washed matching two-piece.',3199,3699,'Bestseller'),
  p('mc-20','cat-5','Knit Co-Ord','knit-co-ord','Soft luxury paired','Knit-texture matching tee + pants.',3399,null,'New'),
  p('mc-21','cat-5','Summer Set','summer-set','Light and matched','Lightweight cotton co-ord for warm days.',2899,3299),
  p('mc-22','cat-5','Night Out Set','night-out-set','Dark, sharp, paired','All-black matching set with subtle texture.',3599,null,'Limited'),
  p('mc-23','cat-5','Patchwork Set','patchwork-set','Art from two pieces','Patchwork detail matching co-ord.',3799,4299,'Limited'),
  p('mc-24','cat-5','Classic Co-Ord','classic-co-ord','Never not right','Classic cotton tee + pants. The essential set.',2999,3399,'Bestseller'),
  p('mc-25','cat-5','Archive Set','archive-set','From the original run','Numbered archive co-ord. Limited pieces.',5499,null,'Limited'),
];

// ── CATEGORY 6: Women's Combo ─────────────────────────────────────────────────
const WC: Product[] = [
  p('wc-01','cat-6','Drift Wave Set','drift-wave-set','Flow as a unit','Bias-cut top + wide-leg pants. Modal-cotton.',3499,3999,'New'),
  p('wc-02','cat-6','Femme Co-Ord','femme-co-ord','Power in pairing','Oversized tee + matching wide-leg pants.',3199,null,'Bestseller'),
  p('wc-03','cat-6','Pastel Duo','pastel-duo','Soft from head to toe','Matching pastel-dyed two-piece set.',3099,3599,'New'),
  p('wc-04','cat-6','Linen Set','linen-set','Summer in a set','Linen-cotton matching top + pants.',3699,4299,'Limited'),
  p('wc-05','cat-6','Ribbed Co-Ord','ribbed-co-ord','Stretch as luxury','Ribbed cotton matching set.',2999,3399),
  p('wc-06','cat-6','Terry Luxe Set','terry-luxe-set','Lounge like royalty','260GSM French terry matching set.',3799,4299,'New'),
  p('wc-07','cat-6','Floral Co-Ord','floral-co-ord','Bloom as a set','Cotton matching set with floral detail.',3299,null,'New'),
  p('wc-08','cat-6','Minimal Duo','minimal-duo','Together, simply','Minimal cotton matching two-piece.',2999,3399,'Bestseller'),
  p('wc-09','cat-6','Washed Matching Set','washed-matching-set','Aged in pairs','Enzyme-washed matching co-ord.',3199,3699),
  p('wc-10','cat-6','Tie Detail Set','tie-detail-set','Knots that match','Matching set with tie details.',3399,null,'Limited'),
  p('wc-11','cat-6','Sheer Layered Set','sheer-layered-set','Layers of intention','Sheer overlay matching co-ord.',3599,3999,'New'),
  p('wc-12','cat-6','Asymm Co-Ord','asymm-co-ord','Balanced imbalance','Asymmetric hem matching set.',3299,null,'Limited'),
  p('wc-13','cat-6','Embroidered Set','embroidered-set','Handcraft throughout','Cotton set with matching embroidery.',3799,4299,'Limited'),
  p('wc-14','cat-6','Vintage Femme Set','vintage-femme-set','Then and now','Vintage-washed feminine matching set.',3199,3699,'Bestseller'),
  p('wc-15','cat-6','Crop Co-Ord','crop-co-ord','Less on top, more impact','Cropped top + matching pants set.',2899,3299,'New'),
  p('wc-16','cat-6','Wide Leg Set','wide-leg-set','Volume as luxury','Oversized tee + wide-leg pants matching set.',3399,null),
  p('wc-17','cat-6','Ruched Set','ruched-set','Gathered luxury','Cotton set with ruched detail throughout.',3199,3699,'New'),
  p('wc-18','cat-6','Sport Chic Set','sport-chic-set','Athletic, never basic','Athletic-inspired feminine co-ord.',3299,3799),
  p('wc-19','cat-6','Modal Duo','modal-duo','Softest pair','Modal-cotton matching set. Like wearing clouds.',3499,3999,'Limited'),
  p('wc-20','cat-6','Print Co-Ord Women','print-co-ord-women','Head to toe art','All-over print matching set for women.',3299,null,'New'),
  p('wc-21','cat-6','Night Edit Set','night-edit-set','Evening, together','Dark tonal matching set for evenings.',3499,3999,'Limited'),
  p('wc-22','cat-6','Summer Duo','summer-duo','Light as a pair','Lightweight linen co-ord for summer.',2999,3399,'Bestseller'),
  p('wc-23','cat-6','Colour Block Set','colour-block-set','Bold in pairs','Colour-blocked matching two-piece.',3199,null,'New'),
  p('wc-24','cat-6','Essential Co-Ord','essential-co-ord','The everyday set','Classic cotton tee + pants. Essential pairing.',2899,3299,'Bestseller'),
  p('wc-25','cat-6','Archive Women Set','archive-women-set','From the original run','Numbered archive co-ord for women.',5299,null,'Limited'),
];

// ── COMBINED ──────────────────────────────────────────────────────────────────
export const MOCK_PRODUCTS: Product[] = [...MOS, ...WOS, ...MSL, ...WSL, ...MC, ...WC];

export const PRODUCTS_BY_CATEGORY: Record<string, Product[]> = {
  'cat-1': MOS, 'cat-2': WOS, 'cat-3': MSL,
  'cat-4': WSL, 'cat-5': MC,  'cat-6': WC,
};

export const PRODUCT_REVIEWS: Record<string, Array<{name:string;rating:number;text:string;tag:string;date:string;id:number}>> = {
  'Urban Flux Tee': [
    { id:1, name:'Aryan K.', rating:5, text:'Absolutely worth every rupee. The fabric weight is perfect. The drop shoulder fits exactly as described.', tag:'Verified Purchase', date:'Mar 2026' },
    { id:2, name:'Priya M.', rating:4, text:'Great quality, true to size. The enzyme wash gives it that perfect lived-in feel from day one.', tag:'Verified Purchase', date:'Feb 2026' },
    { id:3, name:'Rohan S.', rating:5, text:'This is my third Rare Ease piece and each one has only gotten better with wear.', tag:'Verified Purchase', date:'Feb 2026' },
    { id:4, name:'Meera T.', rating:5, text:'Finally found a tee that does not lose its shape after washing.', tag:'Verified Purchase', date:'Jan 2026' },
  ],
  'Block Core Set': [
    { id:5, name:'Dev P.', rating:5, text:'The co-ord game is real with this one. Heavy French terry feels premium.', tag:'Verified Purchase', date:'Mar 2026' },
    { id:6, name:'Naina R.', rating:4, text:'Love the concept, love the execution. The jacket is the real star here.', tag:'Verified Purchase', date:'Feb 2026' },
  ],
};

export function formatPrice(price: number): string {
  return `₹${price.toLocaleString('en-IN')}`;
}

export function getProductsByCategory(categoryId: string): Product[] {
  return PRODUCTS_BY_CATEGORY[categoryId] ?? [];
}

export function getInventoryForVariant(product: Product, variantId: string): number {
  const inv = product.inventory?.find((i) => i.variant_id === variantId);
  return inv ? inv.quantity - inv.reserved : 0;
}