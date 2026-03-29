import { MOCK_PRODUCTS } from './mockData';
import { CATEGORIES } from './categories';
import type { Product } from '@/types';

export interface AdminOrder {
  id: string; customer: string; email: string; phone: string; city: string;
  items: { name: string; size: string; qty: number; price: number }[];
  subtotal: number; total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  payment: 'paid' | 'pending' | 'failed' | 'refunded';
  createdAt: string; address: string;
  trackingNumber?: string; courier?: string; notes?: string;
}
export interface AdminReview {
  id: string; productId: string; productName: string; customer: string;
  rating: number; body: string; approved: boolean; verified: boolean; createdAt: string;
}
export interface HeroSlide { id: number; src: string; label: string; sub: string; ctaText?: string; ctaLink?: string; active: boolean; }
export interface AnnouncementMsg { id: number; text: string; active: boolean; }

export interface ExchangeRequest {
  id: string; orderId: string; customer: string; email: string; phone: string;
  type: 'exchange' | 'cancellation';
  reason: 'damage' | 'wrong_item' | 'size' | 'cancel_before_production' | 'other';
  reasonLabel: string;
  items: { name: string; size: string; qty: number; price: number }[];
  wantSize?: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  deliveredAt?: string; requestedAt: string;
  withinWindow: boolean; shippingBy: 'rareease' | 'customer';
  adminNote?: string; proofNote?: string;
}

export const MOCK_ADMIN_ORDERS: AdminOrder[] = [
  { id:'RE847291',customer:'Aryan Kumar',email:'aryan@gmail.com',phone:'9876543210',city:'Bengaluru',items:[{name:'Urban Flux Tee',size:'M',qty:1,price:2199},{name:'Raw Hem Tee',size:'L',qty:1,price:2299}],subtotal:4498,total:4498,status:'shipped',payment:'paid',createdAt:'2026-03-20T10:32:00Z',address:'14, 2nd Cross, Koramangala, Bengaluru 560034',trackingNumber:'DTDC123456789IN',courier:'DTDC' },
  { id:'RE731056',customer:'Priya Sharma',email:'priya.s@outlook.com',phone:'9123456780',city:'Mumbai',items:[{name:'Cami Oversized',size:'S',qty:2,price:1799}],subtotal:3598,total:3598,status:'delivered',payment:'paid',createdAt:'2026-03-18T14:15:00Z',address:'8B, Linking Road, Bandra West, Mumbai 400050' },
  { id:'RE612834',customer:'Rahul Nair',email:'rahul.nair@gmail.com',phone:'8888123456',city:'Pune',items:[{name:'Arch Logo Tee',size:'XL',qty:1,price:2399}],subtotal:2399,total:2399,status:'processing',payment:'paid',createdAt:'2026-03-21T09:45:00Z',address:'22, Koregaon Park, Pune 411001' },
  { id:'RE598102',customer:'Sneha Iyer',email:'sneha.iyer@yahoo.com',phone:'7777654321',city:'Chennai',items:[{name:'Raw Edge Tank',size:'M',qty:1,price:1799},{name:'Soft Drape Tee',size:'S',qty:1,price:2499}],subtotal:4298,total:4298,status:'pending',payment:'paid',createdAt:'2026-03-22T08:10:00Z',address:'5, Anna Nagar, Chennai 600040' },
  { id:'RE547213',customer:'Vikram Patel',email:'vpatel@gmail.com',phone:'9988776655',city:'Ahmedabad',items:[{name:'Block Print Tee',size:'L',qty:1,price:2799}],subtotal:2799,total:2799,status:'cancelled',payment:'refunded',createdAt:'2026-03-17T16:30:00Z',address:'101, CG Road, Ahmedabad 380009' },
  { id:'RE489320',customer:'Aisha Kapoor',email:'aisha.k@gmail.com',phone:'9765432100',city:'Delhi',items:[{name:"Women's Combo Set",size:'M',qty:1,price:3599}],subtotal:3599,total:3599,status:'delivered',payment:'paid',createdAt:'2026-03-15T11:00:00Z',address:'7, Hauz Khas Village, New Delhi 110016' },
  { id:'RE463991',customer:'Dev Mehta',email:'dev.m@icloud.com',phone:'8765432109',city:'Hyderabad',items:[{name:'Pigment Wash Tee',size:'M',qty:2,price:2199}],subtotal:4398,total:4398,status:'shipped',payment:'paid',createdAt:'2026-03-19T13:55:00Z',address:'33, Banjara Hills, Hyderabad 500034',courier:'Shiprocket' },
  { id:'RE441205',customer:'Kavya Reddy',email:'kavya.r@gmail.com',phone:'9654321087',city:'Bengaluru',items:[{name:'Drop Shoulder Tee',size:'S',qty:1,price:2399},{name:'Cami Oversized',size:'S',qty:1,price:1799}],subtotal:4198,total:4198,status:'processing',payment:'paid',createdAt:'2026-03-22T07:30:00Z',address:'9, Indiranagar, Bengaluru 560038' },
];

export const MOCK_EXCHANGES: ExchangeRequest[] = [
  { id:'EX-001',orderId:'RE731056',customer:'Priya Sharma',email:'priya.s@outlook.com',phone:'9123456780',type:'exchange',reason:'size',reasonLabel:'Size issue',items:[{name:'Cami Oversized',size:'S',qty:1,price:1799}],wantSize:'M',status:'pending',deliveredAt:'2026-03-20T10:00:00Z',requestedAt:'2026-03-20T18:32:00Z',withinWindow:true,shippingBy:'customer',proofNote:'Customer shared unboxing video — item received in S but wanted M' },
  { id:'EX-002',orderId:'RE489320',customer:'Aisha Kapoor',email:'aisha.k@gmail.com',phone:'9765432100',type:'exchange',reason:'damage',reasonLabel:'Item damaged',items:[{name:"Women's Combo Set",size:'M',qty:1,price:3599}],status:'approved',deliveredAt:'2026-03-17T14:00:00Z',requestedAt:'2026-03-17T16:45:00Z',withinWindow:true,shippingBy:'rareease',adminNote:'Seam defect confirmed from photos. Replacement dispatched 18 Mar.' },
  { id:'EX-003',orderId:'RE463991',customer:'Dev Mehta',email:'dev.m@icloud.com',phone:'8765432109',type:'exchange',reason:'wrong_item',reasonLabel:'Wrong item sent',items:[{name:'Pigment Wash Tee',size:'M',qty:1,price:2199}],wantSize:'L',status:'completed',deliveredAt:'2026-03-21T11:00:00Z',requestedAt:'2026-03-21T13:10:00Z',withinWindow:true,shippingBy:'rareease',adminNote:'We dispatched M but order was for L. Replacement sent.' },
  { id:'EX-004',orderId:'RE612834',customer:'Rahul Nair',email:'rahul.nair@gmail.com',phone:'8888123456',type:'cancellation',reason:'cancel_before_production',reasonLabel:'Cancel before production',items:[{name:'Arch Logo Tee',size:'XL',qty:1,price:2399}],status:'pending',requestedAt:'2026-03-21T11:00:00Z',withinWindow:true,shippingBy:'rareease',proofNote:'Requested within 2 working days — production not started.' },
  { id:'EX-005',orderId:'RE598102',customer:'Sneha Iyer',email:'sneha.iyer@yahoo.com',phone:'7777654321',type:'exchange',reason:'size',reasonLabel:'Size issue',items:[{name:'Soft Drape Tee',size:'S',qty:1,price:2499}],wantSize:'M',status:'rejected',deliveredAt:'2026-03-23T09:00:00Z',requestedAt:'2026-03-23T21:00:00Z',withinWindow:false,shippingBy:'customer',adminNote:'Request made 12 hours after 48-hour window expired. Declined per policy.' },
];

export const MOCK_ADMIN_REVIEWS: AdminReview[] = [
  { id:'rv-001',productId:'mos-01',productName:'Urban Flux Tee',customer:'Aryan K.',rating:5,body:'Absolutely love the quality. The drop shoulder fit is perfect and the fabric feels premium. Will be ordering more.',approved:true,verified:true,createdAt:'2026-03-20' },
  { id:'rv-002',productId:'wos-01',productName:'Cami Oversized',customer:'Priya S.',rating:5,body:'Best purchase this year. The fabric is so soft and the oversized fit looks incredible. Got so many compliments.',approved:true,verified:true,createdAt:'2026-03-19' },
  { id:'rv-003',productId:'mos-03',productName:'Arch Logo Tee',customer:'Rahul N.',rating:4,body:'Great tee. The arch logo is a subtle flex. Only giving 4 stars because shipping took a bit longer than expected.',approved:true,verified:true,createdAt:'2026-03-18' },
  { id:'rv-004',productId:'mos-08',productName:'Pigment Wash Tee',customer:'Kiran M.',rating:5,body:'The pigment wash gives it a really unique look. No two are the same apparently! Great brand.',approved:false,verified:true,createdAt:'2026-03-21' },
  { id:'rv-005',productId:'wos-03',productName:'Raw Edge Tank',customer:'Sneha I.',rating:3,body:"Quality is good but sizing runs a bit large. I'd suggest ordering one size down if you want a regular fit.",approved:false,verified:false,createdAt:'2026-03-22' },
  { id:'rv-006',productId:'mc-01',productName:"Men's Combo Set",customer:'Dev M.',rating:5,body:'Both pieces in the combo are incredible. The tones complement each other perfectly. Premium packaging too.',approved:true,verified:true,createdAt:'2026-03-17' },
  { id:'rv-007',productId:'wc-01',productName:"Women's Combo Set",customer:'Aisha K.',rating:5,body:'Wore this to a dinner and got asked about the brand three times. Worth every rupee.',approved:true,verified:true,createdAt:'2026-03-16' },
  { id:'rv-008',productId:'mos-06',productName:'Block Print Tee',customer:'Rohan V.',rating:4,body:'The block print detail is really beautiful. Slight variation in each piece makes it feel special. Good quality cotton.',approved:false,verified:true,createdAt:'2026-03-22' },
];

export const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  { id:1, src:'/hero/slide-1.jpg', label:'Drift Culture',   sub:"Women's Combo Set",            ctaText:'Shop Now', ctaLink:'#shop', active:true  },
  { id:2, src:'/hero/slide-2.jpg', label:'Never Stop',      sub:"Women's Oversized Tee — Back", ctaText:'Shop Now', ctaLink:'#shop', active:true  },
  { id:3, src:'/hero/slide-3.jpg', label:'Street Core',     sub:"Women's Combo — Side",         ctaText:'Shop Now', ctaLink:'#shop', active:true  },
  { id:4, src:'/hero/slide-4.jpg', label:'Graphic Archive', sub:"Women's Oversized Tee",        ctaText:'Shop Now', ctaLink:'#shop', active:true  },
  { id:5, src:'/hero/slide-5.jpg', label:'Surf California', sub:"Men's Oversized Tee",          ctaText:'Shop Now', ctaLink:'#shop', active:true  },
  { id:6, src:'/hero/slide-6.jpg', label:'Heartbeat',       sub:"Men's Oversized Tee",          ctaText:'Shop Now', ctaLink:'#shop', active:false },
];

export const DEFAULT_ANNOUNCEMENTS: AnnouncementMsg[] = [
  { id:1, text:'✦ Free shipping pan India on all orders ✦',       active:true  },
  { id:2, text:'✦ SS25 Drop is live — limited stock ✦',           active:true  },
  { id:3, text:'✦ New drops every Friday · @rareeaseofficial ✦',  active:true  },
];

export function getAdminStats() {
  const orders = MOCK_ADMIN_ORDERS;
  const revenue = orders.filter(o => o.payment === 'paid').reduce((s, o) => s + o.total, 0);
  const pending = orders.filter(o => o.status === 'pending' || o.status === 'processing').length;
  const shipped = orders.filter(o => o.status === 'shipped').length;
  const totalOrders = orders.length;
  const lowStock: { name: string; size: string; qty: number; productId: string }[] = [];
  MOCK_PRODUCTS.forEach(p => {
    p.inventory?.forEach(inv => {
      const variant = p.variants?.find(v => v.id === inv.variant_id);
      if (variant && inv.quantity <= 3) lowStock.push({ name: p.name, size: variant.size, qty: inv.quantity, productId: p.id });
    });
  });
  const pendingReviews = MOCK_ADMIN_REVIEWS.filter(r => !r.approved).length;
  const pendingExchanges = MOCK_EXCHANGES.filter(e => e.status === 'pending').length;
  return { revenue, pending, shipped, totalOrders, lowStock: lowStock.slice(0, 8), pendingReviews, pendingExchanges };
}

export function getAdminProducts(): Product[] { return MOCK_PRODUCTS; }
export { CATEGORIES };

export interface HeroTextConfig { eyebrow: string; headline: string; ctaPrimary: string; ctaSecondary: string; }
export const DEFAULT_HERO_TEXT: HeroTextConfig = { eyebrow:'SS25 · Now Live', headline:'WEAR THE RARE.', ctaPrimary:'Shop Now', ctaSecondary:'All Drops' };
