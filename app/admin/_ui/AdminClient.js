'use client';
import { useEffect } from 'react';

// Perilaku admin.js lama via event delegation (aman terhadap hydration React).
export default function AdminClient() {
  useEffect(() => {
    const $ = (id) => document.getElementById(id);
    const setSidebar = (open) => {
      $('adminSidebar')?.classList.toggle('mobile-open', open);
      $('adminBackdrop')?.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    };
    const updatePreview = () => {
      const box = $('theme-preview-box');
      if (!box) return;
      [['primary_color', '--preview-primary'], ['accent_color', '--preview-accent'], ['bg_dark', '--preview-bg-dark'], ['bg_card', '--preview-bg-card']].forEach(([id, v]) => {
        const el = $(id);
        if (el) box.style.setProperty(v, el.value);
      });
    };
    const filterCards = (btn, attr, itemAttr) => {
      const f = btn.getAttribute(attr);
      document.querySelectorAll(`.admin-tab-btn[${attr}]`).forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll(`[${itemAttr}]`).forEach((c) => { c.style.display = f === 'all' || c.getAttribute(itemAttr) === f ? '' : 'none'; });
    };
    const onClick = (e) => {
      const el = e.target.closest('[data-open],[data-close],[data-confirm],[data-fill],[data-cat-filter],[data-dir-filter],[data-price-cat],#adminSidebarToggle,#adminSidebarClose,#adminBackdrop');
      if (e.target.classList?.contains('admin-modal-overlay')) e.target.classList.remove('open');
      if (!el) return;
      if (el.dataset.confirm && !window.confirm(el.dataset.confirm)) { e.preventDefault(); return; }
      if (el.dataset.fill) {
        const form = $(el.dataset.open)?.querySelector('form');
        const d = JSON.parse(el.dataset.fill);
        if (form) Object.keys(d).forEach((k) => { if (form.elements[k]) form.elements[k].value = d[k] ?? ''; });
      }
      if (el.dataset.open) { $(el.dataset.open)?.classList.add('open'); if (el.dataset.sel) { const s = $(el.dataset.open)?.querySelector('[name=service_id]'); if (s) s.value = el.dataset.sel; } }
      if (el.dataset.close) $(el.dataset.close)?.classList.remove('open');
      if (el.id === 'adminSidebarToggle') setSidebar(true);
      if (el.id === 'adminSidebarClose' || el.id === 'adminBackdrop') setSidebar(false);
      if (el.dataset.catFilter !== undefined) filterCards(el, 'data-cat-filter', 'data-cat');
      if (el.dataset.dirFilter !== undefined) filterCards(el, 'data-dir-filter', 'data-dir');
      if (el.dataset.priceCat !== undefined) filterCards(el, 'data-price-cat', 'data-price-item');
    };
    const onInput = (e) => {
      const t = e.target;
      if (t.classList?.contains('color-swatch-input')) {
        const txt = $(t.dataset.sync);
        if (txt) { txt.value = t.value.toUpperCase(); updatePreview(); }
      } else if (t.id && /^#[0-9A-F]{6}$/i.test(t.value || '')) {
        const sw = document.querySelector(`.color-swatch-input[data-sync="${t.id}"]`);
        if (sw) { sw.value = t.value; updatePreview(); }
      }
    };
    const onChange = (e) => {
      const t = e.target;
      if (t.type === 'file' && t.dataset.preview && t.files[0]) {
        const im = $(t.dataset.preview);
        if (im) { const r = new FileReader(); r.onload = (ev) => { im.src = ev.target.result; im.style.display = 'block'; }; r.readAsDataURL(t.files[0]); }
      }
      if (t.dataset.catName) { const f = t.form; if (f?.category_name) f.category_name.value = t.options[t.selectedIndex].text; }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { document.querySelectorAll('.admin-modal-overlay.open').forEach((m) => m.classList.remove('open')); setSidebar(false); }
    };
    document.addEventListener('click', onClick);
    document.addEventListener('input', onInput);
    document.addEventListener('change', onChange);
    document.addEventListener('keydown', onKey);
    updatePreview();
    return () => { document.removeEventListener('click', onClick); document.removeEventListener('input', onInput); document.removeEventListener('change', onChange); document.removeEventListener('keydown', onKey); };
  }, []);
  return null;
}
