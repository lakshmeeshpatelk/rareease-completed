'use client';
import { useState, useRef, useEffect } from 'react';
import { useAdminStore } from '@/store/adminStore';
import { CATEGORIES } from '@/lib/categories';
import { formatPrice } from '@/lib/utils';
import type { Product, Variant } from '@/types';

const BADGES   = ['', 'Bestseller', 'New', 'Limited'] as const;
const SIZES    = ['S', 'M', 'L', 'XL', 'XXL'] as const;

type NewProductForm = {
  name: string; category_id: string; tagline: string; description: string;
  price: string; original_price: string; badge: string; is_featured: boolean;
  imagePreview?: string;
};

const emptyForm = (): NewProductForm => ({
  name:'', category_id:'cat-1', tagline:'', description:'',
  price:'', original_price:'', badge:'', is_featured: false,
});

function slugify(name: string) {
  return name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function seededQty(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (Math.imul(31, h) + id.charCodeAt(i)) | 0;
  return (Math.abs(h) % 13) + 3;
}

function buildProduct(form: NewProductForm, existingCount: number): Product {
  const catPrefix = { 'cat-1':'mos','cat-2':'wos','cat-3':'msl','cat-4':'wsl','cat-5':'mc','cat-6':'wc' }[form.category_id] ?? 'prd';
  const id = `${catPrefix}-${String(existingCount+1).padStart(2,'0')}-${Date.now().toString(36)}`;
  const variants: Variant[] = SIZES.map((size, i) => ({ id:`${id}-v${i+1}`, product_id:id, size: size as Variant['size'], sku:`${id}-${size}` }));
  const inventory = variants.map(v => ({ id:`inv-${v.id}`, variant_id:v.id, quantity:seededQty(v.id), reserved:0 }));
  return {
    id, category_id:form.category_id, name:form.name.trim(), slug:slugify(form.name)||id,
    tagline:form.tagline.trim()||undefined, description:form.description.trim()||undefined,
    price:Number(form.price), original_price:form.original_price?Number(form.original_price):undefined,
    badge:form.badge||undefined, is_featured:form.is_featured, is_active:true,
    created_at:new Date().toISOString(), variants, inventory,
  };
}

type EditForm = { name:string; price:string; original_price:string; badge:string; tagline:string; description:string; is_active:boolean; category_id:string; imagePreview?:string; };

function ValidationMsg({ msg }: { msg: string }) {
  return <div style={{ fontSize:11, color:'var(--adm-red)', marginTop:5 }}>{msg}</div>;
}

// ── Image upload widget ───────────────────────────────────────────
function ImageUpload({ preview, onUpload }: { preview?: string; onUpload: (dataUrl: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const handleFile = (f: File) => {
    if (!f.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = e => { if (e.target?.result) onUpload(e.target.result as string); };
    reader.readAsDataURL(f);
  };
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };
  return (
    <div
      onClick={() => ref.current?.click()}
      onDrop={onDrop}
      onDragOver={e => e.preventDefault()}
      style={{
        position:'relative', width:'100%', aspectRatio:'1/1', maxHeight:180,
        border:'1px dashed rgba(255,255,255,0.15)', cursor:'pointer',
        background: preview ? 'transparent' : 'rgba(255,255,255,0.03)',
        display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden',
        transition:'border-color 0.2s',
      }}
      onMouseEnter={e => e.currentTarget.style.borderColor='rgba(195,206,148,0.4)'}
      onMouseLeave={e => e.currentTarget.style.borderColor='rgba(255,255,255,0.15)'}
    >
      {preview ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="Product" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
          <div style={{ position:'absolute', inset:0, background:'rgba(0,0,0,0.5)', opacity:0, display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, color:'#fff', letterSpacing:'0.1em', fontWeight:700, transition:'opacity 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.opacity='1'} onMouseLeave={e => e.currentTarget.style.opacity='0'}>
            Change Image
          </div>
        </>
      ) : (
        <div style={{ textAlign:'center', color:'rgba(255,255,255,0.25)' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ display:'block', margin:'0 auto 8px' }}><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
          <div style={{ fontSize:11 }}>Upload image</div>
          <div style={{ fontSize:9, marginTop:3 }}>Click or drag & drop</div>
        </div>
      )}
      <input ref={ref} type="file" accept="image/*" style={{ display:'none' }}
        onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
    </div>
  );
}

export default function AdminProducts() {
  const { products, loadProducts, toggleProductActive, toggleProductFeatured, updateProductPrice, updateProductBadge, addProduct, deleteProduct, loading } = useAdminStore();
  const [filter,    setFilter]    = useState('all');
  const [query,     setQuery]     = useState('');
  const [editing,   setEditing]   = useState<Product | null>(null);
  const [editForm,  setEditForm]  = useState<EditForm>({ name:'',price:'',original_price:'',badge:'',tagline:'',description:'',is_active:true,category_id:'cat-1' });
  const [adding,    setAdding]    = useState(false);
  const [newForm,   setNewForm]   = useState<NewProductForm>(emptyForm());
  const [errors,    setErrors]    = useState<Partial<NewProductForm>>({});
  const [deleting,  setDeleting]  = useState<Product | null>(null);
  const [saved,     setSaved]     = useState(false);
  const [selected,  setSelected]  = useState<Set<string>>(new Set());
  const flashTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => { loadProducts(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const visible = products.filter(p => {
    const matchCat = filter === 'all' || p.category_id === filter;
    const q = query.toLowerCase();
    return matchCat && (!q || p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q));
  });

  const allVisibleSelected = visible.length > 0 && visible.every(p => selected.has(p.id));
  const toggleSelect = (id: string) => setSelected(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleSelectAll = () => {
    if (allVisibleSelected) setSelected(prev => { const n = new Set(prev); visible.forEach(p => n.delete(p.id)); return n; });
    else setSelected(prev => { const n = new Set(prev); visible.forEach(p => n.add(p.id)); return n; });
  };

  const bulkSetActive = async (active: boolean) => {
    await Promise.all(visible.filter(p => selected.has(p.id) && p.is_active !== active).map(p => toggleProductActive(p.id)));
    setSelected(new Set()); flashSaved();
  };
  const bulkSetBadge = async (badge: string) => {
    await Promise.all([...selected].map(id => updateProductBadge(id, badge)));
    setSelected(new Set()); flashSaved();
  };
  const bulkDelete = async () => {
    await Promise.all([...selected].map(id => deleteProduct(id)));
    setSelected(new Set());
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setEditForm({ name:p.name, price:String(p.price), original_price:String(p.original_price??''), badge:p.badge??'', tagline:p.tagline??'', description:p.description??'', is_active:p.is_active, category_id:p.category_id });
  };

  const saveEdit = async () => {
    if (!editing || !editForm.name.trim() || !Number(editForm.price)) return;
    await updateProductPrice(editing.id, Number(editForm.price), editForm.original_price ? Number(editForm.original_price) : undefined);
    await updateProductBadge(editing.id, editForm.badge);
    if (editForm.is_active !== editing.is_active) await toggleProductActive(editing.id);
    setEditing(null); flashSaved();
  };

  const duplicateProduct = async (p: Product) => {
    const newId = `${p.id}-copy-${Date.now().toString(36)}`;
    const variants: Variant[] = (p.variants ?? []).map((v, i) => ({ ...v, id: `${newId}-v${i + 1}`, product_id: newId, sku: `${newId}-${v.size}` }));
    const inventory = variants.map(v => ({ id: `inv-${v.id}`, variant_id: v.id, quantity: 10, reserved: 0 }));
    const copy: Product = { ...p, id: newId, name: `${p.name} (Copy)`, slug: `${p.slug}-copy`, is_active: false, created_at: new Date().toISOString(), variants, inventory };
    await addProduct(copy);
    flashSaved();
  };

  const validateNew = () => {
    const e: Partial<NewProductForm> = {};
    if (!newForm.name.trim()) e.name = 'Product name is required';
    if (!newForm.price || Number(newForm.price) <= 0) e.price = 'Enter a valid price';
    if (newForm.original_price && Number(newForm.original_price) <= Number(newForm.price)) e.original_price = 'Original price must be higher than sale price';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const saveNew = async () => {
    if (!validateNew()) return;
    const product = buildProduct(newForm, products.filter(p => p.category_id === newForm.category_id).length);
    await addProduct(product);
    setAdding(false); setNewForm(emptyForm()); setErrors({}); flashSaved();
  };

  const toggleActive  = async (id: string) => { await toggleProductActive(id); };
  const confirmDelete = async () => { if (deleting) { await deleteProduct(deleting.id); setDeleting(null); } };
  const flashSaved    = () => { setSaved(true); clearTimeout(flashTimer.current); flashTimer.current = setTimeout(() => setSaved(false), 2000); };
  const getCatLabel   = (catId: string) => CATEGORIES.find(c => c.id === catId)?.label ?? catId;
  const nf = (k: keyof NewProductForm) => (e: React.ChangeEvent<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>) =>
    setNewForm(p => ({ ...p, [k]: e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value }));

  return (
    <div>
      {saved && (
        <div style={{ position:'fixed', top:20, right:20, zIndex:9999, background:'rgba(195,206,148,0.15)', border:'1px solid rgba(195,206,148,0.4)', color:'var(--adm-sage)', fontSize:12, fontWeight:700, letterSpacing:'0.15em', padding:'10px 18px' }}>
          ✓ SAVED
        </div>
      )}

      <div className="adm-toolbar">
        <div className="adm-search-wrap">
          <span className="adm-search-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg></span>
          <input className="adm-search-input" placeholder="Search products…" value={query} onChange={e => setQuery(e.target.value)} />
        </div>
        <select className="adm-filter-select" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">All Categories</option>
          {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <button className="adm-header-btn adm-header-btn--primary" style={{ marginLeft:'auto' }} onClick={() => { setAdding(true); setNewForm(emptyForm()); setErrors({}); }}>
          + Add Product
        </button>
      </div>

      {selected.size > 0 && (
        <div style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 16px', background:'rgba(195,206,148,0.07)', border:'1px solid rgba(195,206,148,0.2)', marginBottom:12 }}>
          <span style={{ fontSize:11, fontWeight:700, color:'var(--adm-sage)', letterSpacing:'0.1em' }}>{selected.size} selected</span>
          <div style={{ width:1, height:16, background:'rgba(255,255,255,0.1)' }} />
          <button className="adm-act-btn adm-act-btn--sage" onClick={() => bulkSetActive(true)}>Show All</button>
          <button className="adm-act-btn" onClick={() => bulkSetActive(false)}>Hide All</button>
          <select className="adm-filter-select" style={{ padding:'4px 8px', fontSize:10 }} defaultValue=""
            onChange={e => { if (e.target.value !== '') { bulkSetBadge(e.target.value); e.target.value=''; } }}>
            <option value="">Set Badge…</option>
            <option value="">None</option>
            {['Bestseller','New','Limited'].map(b => <option key={b} value={b}>{b}</option>)}
          </select>
          <button className="adm-act-btn adm-act-btn--red" onClick={() => { if (window.confirm(`Delete ${selected.size} products?`)) bulkDelete(); }}>Delete</button>
          <button className="adm-act-btn" style={{ marginLeft:'auto' }} onClick={() => setSelected(new Set())}>✕ Clear</button>
        </div>
      )}

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th style={{ width:40 }}>
                <input type="checkbox" checked={allVisibleSelected} onChange={toggleSelectAll} style={{ accentColor:'var(--adm-sage)', width:14, height:14, cursor:'pointer' }} />
              </th>
              <th>ID</th><th>Product Name</th><th>Category</th><th>Price</th><th>Original</th><th>Badge</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 && (
              <tr><td colSpan={9} style={{ textAlign:'center', padding:'40px', color:'rgba(255,255,255,0.2)' }}>No products found</td></tr>
            )}
            {visible.map(p => (
              <tr key={p.id} style={{ background: selected.has(p.id) ? 'rgba(195,206,148,0.04)' : undefined }}>
                <td><input type="checkbox" checked={selected.has(p.id)} onChange={() => toggleSelect(p.id)} style={{ accentColor:'var(--adm-sage)', width:14, height:14, cursor:'pointer' }} /></td>
                <td className="muted" style={{ fontFamily:'monospace', fontSize:11 }}>{p.id}</td>
                <td>
                  <div style={{ fontWeight:600 }}>{p.name}</div>
                  {p.tagline && <div style={{ fontSize:10, color:'rgba(255,255,255,0.3)', marginTop:2 }}>{p.tagline}</div>}
                </td>
                <td className="muted">{getCatLabel(p.category_id)}</td>
                <td><span style={{ fontFamily:'Bebas Neue,sans-serif', fontSize:15, letterSpacing:'0.04em' }}>{formatPrice(p.price)}</span></td>
                <td className="muted">{p.original_price ? formatPrice(p.original_price) : '—'}</td>
                <td>{p.badge ? <span className={`adm-badge adm-badge--${p.badge.toLowerCase()}`}>{p.badge}</span> : <span className="muted">—</span>}</td>
                <td><span className={`adm-badge adm-badge--${p.is_active ? 'active' : 'inactive'}`}>{p.is_active ? 'Active' : 'Hidden'}</span></td>
                <td>
                  <div className="adm-actions">
                    <button className="adm-act-btn adm-act-btn--sage" onClick={() => openEdit(p)}>Edit</button>
                    <button className="adm-act-btn" onClick={() => toggleActive(p.id)}>{p.is_active ? 'Hide' : 'Show'}</button>
                    <button className="adm-act-btn" title="Duplicate" onClick={() => duplicateProduct(p)}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                    </button>
                    <button className="adm-act-btn adm-act-btn--red adm-act-btn--icon" onClick={() => setDeleting(p)} aria-label="Delete">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ═══ ADD MODAL ═══ */}
      {adding && (
        <div className="adm-modal-backdrop" onClick={() => setAdding(false)}>
          <div className="adm-modal" style={{ maxWidth:620 }} onClick={e => e.stopPropagation()}>
            <div className="adm-modal-hd">
              <span className="adm-modal-title">ADD NEW PRODUCT</span>
              <button className="adm-act-btn adm-act-btn--icon" onClick={() => setAdding(false)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" strokeLinecap="round"/></svg>
              </button>
            </div>
            <div className="adm-modal-body">
              {/* Image + fields side by side */}
              <div style={{ display:'grid', gridTemplateColumns:'180px 1fr', gap:16, marginBottom:4 }}>
                <div>
                  <label className="adm-field-label">Product Image</label>
                  <ImageUpload preview={newForm.imagePreview} onUpload={url => setNewForm(p => ({ ...p, imagePreview:url }))} />
                  <div style={{ fontSize:9, color:'var(--adm-dim)', marginTop:5 }}>JPG/PNG · will upload to Supabase Storage when connected</div>
                </div>
                <div>
                  <div className="adm-field">
                    <label className="adm-field-label">Category <span style={{ color:'var(--adm-red)' }}>*</span></label>
                    <select className="adm-field-select" value={newForm.category_id} onChange={nf('category_id')}>
                      {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="adm-field">
                    <label className="adm-field-label">Product Name <span style={{ color:'var(--adm-red)' }}>*</span></label>
                    <input className="adm-field-input" value={newForm.name} onChange={nf('name')} placeholder="e.g. Minimal Drop Tee" />
                    {errors.name && <ValidationMsg msg={errors.name} />}
                  </div>
                  <div className="adm-field">
                    <label className="adm-field-label">Tagline</label>
                    <input className="adm-field-input" value={newForm.tagline} onChange={nf('tagline')} placeholder="Short one-liner" />
                  </div>
                </div>
              </div>

              <div className="adm-field">
                <label className="adm-field-label">Description</label>
                <textarea className="adm-field-textarea" value={newForm.description} onChange={nf('description')} rows={3} placeholder="Product description…" />
              </div>
              <div className="adm-field-row">
                <div className="adm-field">
                  <label className="adm-field-label">Selling Price (₹) <span style={{ color:'var(--adm-red)' }}>*</span></label>
                  <input type="number" className="adm-field-input" value={newForm.price} onChange={nf('price')} placeholder="2499" />
                  {errors.price && <ValidationMsg msg={errors.price} />}
                </div>
                <div className="adm-field">
                  <label className="adm-field-label">Original Price (₹) <span style={{ fontSize:9, color:'var(--adm-dim)' }}>if on sale</span></label>
                  <input type="number" className="adm-field-input" value={newForm.original_price} onChange={nf('original_price')} placeholder="2999" />
                  {errors.original_price && <ValidationMsg msg={errors.original_price} />}
                </div>
              </div>
              <div className="adm-field-row">
                <div className="adm-field">
                  <label className="adm-field-label">Badge</label>
                  <select className="adm-field-select" value={newForm.badge} onChange={nf('badge')}>
                    {BADGES.map(b => <option key={b} value={b}>{b || 'None'}</option>)}
                  </select>
                </div>
                <div className="adm-field">
                  <label className="adm-field-label">Featured</label>
                  <div style={{ display:'flex', alignItems:'center', gap:12, paddingTop:10 }}>
                    <label style={{ position:'relative', width:36, height:20, cursor:'pointer', flexShrink:0 }}>
                      <input type="checkbox" checked={newForm.is_featured} onChange={nf('is_featured')} style={{ display:'none' }} />
                      <div style={{ position:'absolute', inset:0, background: newForm.is_featured ? 'rgba(195,206,148,0.2)' : 'rgba(255,255,255,0.1)', border:`1px solid ${newForm.is_featured ? 'rgba(195,206,148,0.4)' : 'var(--adm-border)'}`, borderRadius:2 }} />
                      <div style={{ position:'absolute', top:3, left: newForm.is_featured ? 19 : 3, width:12, height:12, background: newForm.is_featured ? 'var(--adm-sage)' : 'var(--adm-muted)', transition:'left 0.2s' }} />
                    </label>
                    <span style={{ fontSize:11, color:'var(--adm-muted)' }}>{newForm.is_featured ? 'Yes' : 'No'}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="adm-modal-footer">
              <button className="adm-header-btn" onClick={() => setAdding(false)}>Cancel</button>
              <button className="adm-header-btn adm-header-btn--primary" onClick={saveNew}>Add Product →</button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ EDIT MODAL ═══ */}
      {editing && (
        <div className="adm-modal-backdrop" onClick={() => setEditing(null)}>
          <div className="adm-modal" style={{ maxWidth:580 }} onClick={e => e.stopPropagation()}>
            <div className="adm-modal-hd">
              <div>
                <span className="adm-modal-title">EDIT PRODUCT</span>
                <div style={{ fontSize:10, color:'var(--adm-muted)', marginTop:2, fontFamily:'monospace' }}>{editing.id}</div>
              </div>
              <button className="adm-act-btn adm-act-btn--icon" onClick={() => setEditing(null)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" strokeLinecap="round"/></svg>
              </button>
            </div>
            <div className="adm-modal-body">
              {/* Image upload in edit */}
              <div className="adm-field">
                <label className="adm-field-label">Product Image</label>
                <div style={{ display:'flex', gap:12, alignItems:'flex-start' }}>
                  <div style={{ width:100, flexShrink:0 }}>
                    <ImageUpload preview={editForm.imagePreview} onUpload={url => setEditForm(p => ({ ...p, imagePreview:url }))} />
                  </div>
                  <div style={{ fontSize:11, color:'var(--adm-dim)', lineHeight:1.6, paddingTop:8 }}>
                    Upload a new image to replace the current product photo.<br />JPG/PNG recommended.
                  </div>
                </div>
              </div>

              <div className="adm-field"><label className="adm-field-label">Category</label>
                <select className="adm-field-select" value={editForm.category_id} onChange={e => setEditForm(p => ({...p,category_id:e.target.value}))}>
                  {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <div style={{ fontSize:10, color:'var(--adm-dim)', marginTop:4 }}>Move this product to a different category.</div>
              </div>
              <div className="adm-field"><label className="adm-field-label">Product Name</label>
                <input className="adm-field-input" value={editForm.name} onChange={e => setEditForm(p => ({...p,name:e.target.value}))} /></div>
              <div className="adm-field"><label className="adm-field-label">Tagline</label>
                <input className="adm-field-input" value={editForm.tagline} onChange={e => setEditForm(p => ({...p,tagline:e.target.value}))} /></div>
              <div className="adm-field"><label className="adm-field-label">Description</label>
                <textarea className="adm-field-textarea" value={editForm.description} onChange={e => setEditForm(p => ({...p,description:e.target.value}))} rows={3} /></div>
              <div className="adm-field-row">
                <div className="adm-field"><label className="adm-field-label">Selling Price (₹)</label>
                  <input type="number" className="adm-field-input" value={editForm.price} onChange={e => setEditForm(p => ({...p,price:e.target.value}))} /></div>
                <div className="adm-field"><label className="adm-field-label">Original Price (₹)</label>
                  <input type="number" className="adm-field-input" value={editForm.original_price} placeholder="Leave blank if not on sale" onChange={e => setEditForm(p => ({...p,original_price:e.target.value}))} /></div>
              </div>
              <div className="adm-field-row">
                <div className="adm-field"><label className="adm-field-label">Badge</label>
                  <select className="adm-field-select" value={editForm.badge} onChange={e => setEditForm(p => ({...p,badge:e.target.value}))}>
                    {BADGES.map(b => <option key={b} value={b}>{b||'None'}</option>)}</select></div>
                <div className="adm-field"><label className="adm-field-label">Visibility</label>
                  <select className="adm-field-select" value={String(editForm.is_active)} onChange={e => setEditForm(p => ({...p,is_active:e.target.value==='true'}))}>
                    <option value="true">Active</option><option value="false">Hidden</option></select></div>
              </div>
            </div>
            <div className="adm-modal-footer">
              <button className="adm-header-btn" onClick={() => setEditing(null)}>Cancel</button>
              <button className="adm-header-btn adm-header-btn--primary" onClick={saveEdit}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ DELETE CONFIRM ═══ */}
      {deleting && (
        <div className="adm-modal-backdrop" onClick={() => setDeleting(null)}>
          <div className="adm-modal" style={{ maxWidth:420 }} onClick={e => e.stopPropagation()}>
            <div className="adm-modal-hd"><span className="adm-modal-title">DELETE PRODUCT</span></div>
            <div className="adm-modal-body">
              <p style={{ fontSize:13, color:'rgba(255,255,255,0.7)', lineHeight:1.7 }}>
                Delete <strong style={{ color:'var(--adm-text)' }}>{deleting.name}</strong>?<br />
                <span style={{ fontSize:11, color:'var(--adm-muted)' }}>This cannot be undone.</span>
              </p>
            </div>
            <div className="adm-modal-footer">
              <button className="adm-header-btn" onClick={() => setDeleting(null)}>Cancel</button>
              <button className="adm-header-btn" style={{ background:'rgba(255,107,107,0.15)', borderColor:'rgba(255,107,107,0.4)', color:'var(--adm-red)' }} onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
