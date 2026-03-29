'use client';
import { useState, useRef, useEffect } from 'react';
import { DEFAULT_HERO_SLIDES, DEFAULT_ANNOUNCEMENTS, HeroSlide, AnnouncementMsg } from '@/lib/adminData';
import { useAdminStore } from '@/store/adminStore';

export default function AdminContent() {
  const { heroSlides, announcements, loadContent, saveContent, loading } = useAdminStore();
  const [slides,  setSlides]  = useState<HeroSlide[]>(DEFAULT_HERO_SLIDES);
  const [annMsgs, setAnnMsgs] = useState<AnnouncementMsg[]>(DEFAULT_ANNOUNCEMENTS);
  const [saved,   setSaved]   = useState(false);
  const flashTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => { loadContent(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Sync local state when store loads from Supabase
  useEffect(() => {
    if (heroSlides.length > 0) setSlides(heroSlides);
  }, [heroSlides]);
  useEffect(() => {
    if (announcements.length > 0) setAnnMsgs(announcements);
  }, [announcements]);

  // ── Slide helpers ────────────────────────────────────────────────
  const toggleSlide   = (id: number) => setSlides(p => p.map(s => s.id === id ? { ...s, active: !s.active } : s));
  const updateField   = (id: number, key: keyof HeroSlide, val: string) =>
    setSlides(p => p.map(s => s.id === id ? { ...s, [key]: val } : s));
  const moveSlide     = (id: number, dir: -1 | 1) => {
    setSlides(prev => {
      const arr = [...prev];
      const idx = arr.findIndex(s => s.id === id);
      const swapIdx = idx + dir;
      if (swapIdx < 0 || swapIdx >= arr.length) return prev;
      [arr[idx], arr[swapIdx]] = [arr[swapIdx], arr[idx]];
      return arr;
    });
  };

  // ── Announcement helpers ─────────────────────────────────────────
  const toggleAnn    = (id: number) => setAnnMsgs(p => p.map(m => m.id === id ? { ...m, active: !m.active } : m));
  const updateAnnTxt = (id: number, text: string) => setAnnMsgs(p => p.map(m => m.id === id ? { ...m, text } : m));
  const deleteAnn    = (id: number) => setAnnMsgs(p => p.filter(m => m.id !== id));

  const saveAll = async () => {
    await saveContent(slides, annMsgs);
    setSaved(true);
    clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:20 }}>
        <button className="adm-header-btn adm-header-btn--primary" onClick={saveAll} disabled={loading.content}>
          {loading.content ? 'Saving…' : saved ? '✓ Saved' : 'Save All Changes'}
        </button>
      </div>

      {/* ── Hero Slides ─────────────────────────────────────────────── */}
      <div className="adm-content-section">
        <div className="adm-content-section-title">Hero Carousel Slides</div>
        <div style={{ fontSize:11, color:'rgba(255,255,255,0.25)', marginBottom:14, letterSpacing:'0.05em' }}>
          Use the arrows to reorder slides. Edit headline, subtitle, CTA text and link per slide.
        </div>
        <div className="adm-hero-slides">
          {slides.map((s, idx) => (
            <div key={s.id} className={`adm-hero-slide${s.active ? ' active' : ''}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.src} alt={s.label} className={`adm-hero-slide-img${!s.active ? ' inactive' : ''}`} />

              <div className="adm-hero-slide-body">
                <input className="adm-ann-text" style={{ marginBottom:4, fontFamily:'Bebas Neue,sans-serif', fontSize:'max(16px,14px)', letterSpacing:'0.08em' }}
                  value={s.label} onChange={e => updateField(s.id, 'label', e.target.value)} placeholder="Slide headline" />
                <input className="adm-ann-text" style={{ marginBottom:4, fontSize:11 }}
                  value={s.sub} onChange={e => updateField(s.id, 'sub', e.target.value)} placeholder="Subtitle" />
                <input className="adm-ann-text" style={{ marginBottom:4, fontSize:11 }}
                  value={s.ctaText ?? 'Shop Now'} onChange={e => updateField(s.id, 'ctaText', e.target.value)} placeholder="CTA button text" />
                <input className="adm-ann-text" style={{ marginBottom:10, fontSize:'max(16px,11px)', color:'rgba(195,206,148,0.6)' }}
                  value={s.ctaLink ?? '#shop'} onChange={e => updateField(s.id, 'ctaLink', e.target.value)} placeholder="CTA link (e.g. #shop)" />

                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <button onClick={() => moveSlide(s.id, -1)} disabled={idx === 0}
                    style={{ background:'none', border:'1px solid rgba(255,255,255,0.15)', color:'rgba(255,255,255,0.4)', cursor:'pointer', padding:'3px 7px', fontSize:12, opacity: idx === 0 ? 0.3 : 1 }}>↑</button>
                  <button onClick={() => moveSlide(s.id, 1)} disabled={idx === slides.length - 1}
                    style={{ background:'none', border:'1px solid rgba(255,255,255,0.15)', color:'rgba(255,255,255,0.4)', cursor:'pointer', padding:'3px 7px', fontSize:12, opacity: idx === slides.length - 1 ? 0.3 : 1 }}>↓</button>
                  <span style={{ fontSize:9, color:'rgba(255,255,255,0.25)', letterSpacing:'0.1em', textTransform:'uppercase', flex:1 }}>
                    #{idx+1} · {s.active ? 'Visible' : 'Hidden'}
                  </span>
                  <label className="adm-toggle">
                    <input type="checkbox" checked={s.active} onChange={() => toggleSlide(s.id)} />
                    <div className="adm-toggle-track" />
                    <div className="adm-toggle-thumb" />
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Announcement Bar ─────────────────────────────────────────── */}
      <div className="adm-content-section">
        <div className="adm-content-section-title">Announcement Bar Messages</div>
        <div style={{ fontSize:11, color:'rgba(255,255,255,0.25)', marginBottom:14, letterSpacing:'0.05em' }}>
          Messages rotate in the announcement bar. Toggle to show/hide, or delete to remove permanently.
        </div>
        {annMsgs.map(m => (
          <div key={m.id} className="adm-ann-item">
            <span style={{ fontSize:10, color:'rgba(255,255,255,0.3)', fontWeight:700, letterSpacing:'0.15em', minWidth:20 }}>{m.id}</span>
            <input className="adm-ann-text" value={m.text} onChange={e => updateAnnTxt(m.id, e.target.value)} />
            <label className="adm-toggle" style={{ marginLeft:8 }}>
              <input type="checkbox" checked={m.active} onChange={() => toggleAnn(m.id)} />
              <div className="adm-toggle-track" />
              <div className="adm-toggle-thumb" />
            </label>
            <button onClick={() => deleteAnn(m.id)}
              style={{ background:'none', border:'none', color:'rgba(255,107,107,0.5)', cursor:'pointer', fontSize:16, padding:'0 4px', lineHeight:1 }}>×</button>
          </div>
        ))}
        <button className="adm-act-btn adm-act-btn--sage" style={{ marginTop:8 }}
          onClick={() => setAnnMsgs(p => [...p, { id: Date.now(), text:'✦ New announcement ✦', active:true }])}>
          + Add Message
        </button>
      </div>

      {/* ── Site Info / Social ───────────────────────────────────────── */}
      <div className="adm-content-section">
        <div className="adm-content-section-title">Contact & Social Links</div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
          {[
            { label:'Email', placeholder:'rareeaseofficial@gmail.com', defaultValue:'rareeaseofficial@gmail.com' },
            { label:'WhatsApp Number', placeholder:'919XXXXXXXXX', defaultValue:'' },
            { label:'Instagram Handle', placeholder:'@rareeaseofficial', defaultValue:'@rareeaseofficial' },
            { label:'Site URL', placeholder:'https://rarease.com', defaultValue:'https://rarease.com' },
          ].map(f => (
            <div className="adm-field" key={f.label}>
              <label className="adm-field-label">{f.label}</label>
              <input className="adm-field-input" placeholder={f.placeholder} defaultValue={f.defaultValue} />
            </div>
          ))}
        </div>
        <div style={{ marginTop:8, padding:'12px 14px', background:'rgba(195,206,148,0.05)', border:'1px solid rgba(195,206,148,0.15)', fontSize:11, color:'rgba(255,255,255,0.35)', letterSpacing:'0.05em', lineHeight:1.6 }}>
          ✓ Hero slides and announcements are persisted in Supabase. Changes take effect immediately site-wide.
        </div>
      </div>
    </div>
  );
}
