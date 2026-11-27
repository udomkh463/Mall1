'use client';

import { useEffect, useRef, useState } from 'react';
import { Heart, ChevronLeft, ChevronRight, X, Minus, Plus } from 'lucide-react';
import type { Product } from '../lib/server/types';
import { useSiteContent } from '@/app/content-provider';
import './reference-product.css';

export interface ReferenceProductProps {
  brand: string;
  product: Product;
  products: Product[];
  favorite: boolean;
  cartCount: number;
  onFavorite: () => void;
  onShare: () => void;
  onAdd: (quantity: number, variant: string) => boolean | void;
  onBuy: (quantity: number, variant: string) => boolean | void;
  onNavigate: (route: string) => void;
}

function Price({ value, className = '' }: { value: number; className?: string }) {
  const [whole, fraction] = value.toFixed(2).split('.');
  return <span className={'rd-price ' + className}><small>$</small><strong>{whole}</strong><small>.{fraction}</small></span>;
}

export default function ReferenceProduct({ brand, product, products, favorite, cartCount, onFavorite, onShare, onAdd, onBuy, onNavigate }: ReferenceProductProps) {
  const {t}=useSiteContent();
  const [quantity, setQuantity] = useState(1);
  const [variant, setVariant] = useState(product.variants[0] || 'ស្តង់ដារ');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [showReviews, setShowReviews] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const isSpeaker = product.id === 2 && /PULSE4/i.test(product.enName);
  const speakerColorLabels: Record<string, string> = {
    'ស · Type-C': t("product.speaker.white"),
    'ខ្មៅ · Type-C': t("product.speaker.black"),
  };
  const selectedDisplay = isSpeaker && speakerColorLabels[variant] ? t("product.speaker.selectedVariant", {color:speakerColorLabels[variant],size:t("product.speaker.size")}) : variant;
  const speakerVariants = [...product.variants].sort((a, b) => Number(b === 'ស · Type-C') - Number(a === 'ស · Type-C'));
  const gallery = isSpeaker ? [product.image, t("media.reference.speakerDetail1")] : [product.image];
  const maxQuantity = Math.max(1, Math.min(99, product.stock));
  const variantsKey = JSON.stringify(product.variants);
  const recommendations = products.filter(p => p.active && p.id !== product.id).slice(0, 6);

  useEffect(() => {
    setQuantity(1);
    setVariant(product.variants[0] || 'ស្តង់ដារ');
    setGalleryIndex(0);
    setSheetOpen(false);
    setShowReviews(false);
  }, [product.id]);

  useEffect(() => {
    const validVariants = JSON.parse(variantsKey) as string[];
    setVariant(current => validVariants.includes(current) ? current : (validVariants[0] || 'ស្តង់ដារ'));
  }, [variantsKey]);

  useEffect(() => {
    setQuantity(current => Math.max(1, Math.min(maxQuantity, current)));
  }, [maxQuantity]);

  useEffect(() => {
    if (!sheetOpen) return;
    returnFocus.current = document.activeElement as HTMLElement;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    sheetRef.current?.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true });
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setSheetOpen(false);
      if (e.key !== 'Tab') return;
      const focusable = Array.from(sheetRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), [tabindex="0"]') || []);
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
    }
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = oldOverflow;
      document.removeEventListener('keydown', handleKey);
      returnFocus.current?.focus({ preventScroll: true });
    };
  }, [sheetOpen]);

  function finish(buy: boolean) {
    if (product.stock < 1 || !product.active) return;
    const result = (buy ? onBuy : onAdd)(quantity, variant);
    if (result !== false) setSheetOpen(false);
  }

  return <div className="rd-page">
    <section className="rd-gallery" aria-label={t("storefront.product.text008")}>
      <button className="rd-gallery-image" aria-label={gallery.length > 1 ? t("storefront.product.text009") : product.name} onClick={() => setGalleryIndex(i => (i + 1) % gallery.length)}>
        <img src={gallery[galleryIndex] || product.image} alt={product.name} />
      </button>
      <button className="rd-back" aria-label={t("storefront.product.text010")} onClick={() => onNavigate('home')}><ChevronLeft size={22} /></button>
      <span className="rd-gallery-count">{galleryIndex + 1}/{gallery.length}</span>
    </section>

    <section className="rd-info">
      <div className="rd-info-top">
        <div className="rd-price-block"><Price value={product.price} />{product.originalPrice && product.originalPrice > product.price ? <div className="rd-original">{t("storefront.product.text011")}<del>{product.originalPrice.toFixed(2)}</del></div> : null}</div>
        <button className={'rd-small-action ' + (favorite ? 'rd-favorited' : '')} aria-pressed={favorite} onClick={onFavorite} aria-label={t("storefront.product.text012")}>
          {favorite ? <Heart size={23} fill="currentColor" strokeWidth={1.3} /> : <img src={t("media.reference.favorite")} alt="" />}
          <span>{t("storefront.product.text013")}</span>
        </button>
        <button className="rd-small-action" onClick={onShare} aria-label={t("storefront.product.text014")}><img src={t("media.reference.share")} alt="" /><span>{t("storefront.product.text015")}</span></button>
      </div>
      <h1 className="rd-title">{product.name}{isSpeaker ? ' ' + selectedDisplay : ''}</h1>
      <p className="rd-subtitle">{product.description}</p>
    </section>

    <button className="rd-option-row" onClick={() => setSheetOpen(true)}>
      <span className="rd-muted">{t("storefront.product.text016")}</span><span className="rd-selection">{selectedDisplay}</span><img className="rd-chevron" src={t("media.reference.right1")} alt="" />
    </button>
    <div className="rd-delivery-row"><span className="rd-muted">{t("storefront.product.text017")}</span><img src={t("media.reference.location")} alt="" /><span>{t("storefront.product.text018")}</span><small>{t("storefront.product.text019")}</small></div>

    <button className="rd-review-row" onClick={() => setShowReviews(v => !v)} aria-expanded={showReviews}>
      <span>{t("storefront.product.text020")}<br />{t("storefront.product.text021")}</span><small>{t("storefront.product.text022")}<br />{t("storefront.product.text023")}</small><span className="rd-red">{t("storefront.product.text024")}<br />{t("storefront.product.text025")}</span><img className="rd-chevron" src={t("media.reference.right")} alt="" />
    </button>
    {showReviews && <div className="rd-reviews-empty"><img src={t("media.reference.emptyOrders")} alt="" /><p>{t("storefront.product.text022")}</p></div>}

    <section className="rd-store-card">
      <div className="rd-store-main"><img className="rd-store-logo" src={t("media.reference.storeLogo")} alt={brand} /><div className="rd-store-name"><strong>{brand}</strong><span>{t("storefront.product.text026")}</span></div><button onClick={() => onNavigate('home')}>{t("storefront.product.text027")}</button></div>
      <div className="rd-store-features"><span>{t("storefront.product.text001")}</span><span>{t("storefront.product.text028")}</span><span>{t("storefront.product.text017")}</span></div>
    </section>

    {recommendations.length > 0 && <section className="rd-recommendations"><div className="rd-section-heading"><span>{t("storefront.product.text029")}</span><button onClick={() => onNavigate('products')}>{t("storefront.product.text030")}<ChevronRight size={13} /></button></div><div className="rd-recommendation-grid">{recommendations.map(p => <button key={p.id} className="rd-recommendation" onClick={() => onNavigate('product/' + p.id)}><img src={p.image} alt={p.name} loading="lazy" /><span>{p.name}</span><Price value={p.price} /></button>)}</div></section>}

    <section className="rd-description"><div className="rd-detail-heading"><img src={t("media.reference.detailLeft")} alt="" /><span>{t("storefront.product.text031")}</span><img src={t("media.reference.detailRight")} alt="" /></div><p>{product.description}</p><img className="rd-detail-image" src={product.image} alt={product.name} loading="lazy" />{isSpeaker && ['speakerDetail1', 'speakerDetail2', 'speakerDetail3'].map((key, i) => <img key={key} className="rd-detail-image" src={t('media.reference.'+key)} alt={t("product.detailImageAlt", {name:product.enName,index:i+1})} loading="lazy" />)}<p className="rd-sample-note">{t("storefront.product.text032")}</p></section>

    <div className="rd-bottom-bar">
      <button className="rd-bottom-icon" onClick={() => onNavigate('home')}><img src={t("media.reference.store")} alt="" /><span>{t("storefront.product.text033")}</span></button>
      <button className="rd-bottom-icon" onClick={() => onNavigate('support')}><img src={t("media.reference.service")} alt="" /><span>{t("storefront.product.text034")}</span></button>
      <button className="rd-bottom-icon" onClick={() => onNavigate('cart')} aria-label={t("product.cartCount", {count:cartCount})}><img src={t("media.reference.cart")} alt="" />{cartCount > 0 && <b className="rd-cart-count">{cartCount > 99 ? '99+' : cartCount}</b>}<span>{t("storefront.product.text035")}</span></button>
      <div className="rd-combined-actions"><button className="rd-add" onClick={() => setSheetOpen(true)} disabled={!product.active || product.stock < 1}>{t("storefront.product.text036")}</button><button className="rd-buy" onClick={() => setSheetOpen(true)} disabled={!product.active || product.stock < 1}>{product.stock > 0 ? t("storefront.product.text037") : t("storefront.product.text038")}</button></div>
    </div>

    {sheetOpen && <div className="rd-sheet-overlay" onClick={e => { if (e.target === e.currentTarget) setSheetOpen(false); }}>
      <div ref={sheetRef} className="rd-sheet" role="dialog" aria-modal="true" aria-labelledby="rd-sheet-title">
        <div className="rd-sheet-product"><img className="rd-sheet-thumb" src={product.image} alt={product.name} /><div><Price value={product.price} /><p className="rd-stock">{t("product.stock", {count:product.stock})}</p><p id="rd-sheet-title">{t("product.selection", {variant:selectedDisplay})}</p></div><button className="rd-sheet-close" onClick={() => setSheetOpen(false)} aria-label={t("storefront.product.text039")}><X size={18} strokeWidth={1} /></button></div>
        <div className="rd-sheet-scroll">{isSpeaker ? <>
          <section className="rd-variant-section rd-color-section"><h2>{t("storefront.product.text040")}</h2><div className="rd-variants">{speakerVariants.map(v => <button className={variant === v ? 'rd-variant-active' : ''} key={v} onClick={() => setVariant(v)} aria-pressed={variant === v}>{speakerColorLabels[v] || v}</button>)}</div></section>
          <section className="rd-variant-section rd-size-section"><h2>{t("storefront.product.text041")}</h2><div className="rd-variants"><button className="rd-variant-active" aria-pressed="true" onClick={() => setVariant(variant)}>{t("product.speaker.size")}</button></div></section>
        </> : <section className="rd-variant-section"><h2>{t("storefront.product.text042")}</h2><div className="rd-variants">{product.variants.map(v => <button className={variant === v ? 'rd-variant-active' : ''} key={v} onClick={() => setVariant(v)} aria-pressed={variant === v}>{v}</button>)}</div></section>}
          <div className="rd-quantity-row"><label htmlFor="rd-quantity">{t("storefront.product.text043")}</label><div className="rd-quantity-control"><button aria-label={t("storefront.product.text044")} onClick={() => setQuantity(q => Math.max(1, q - 1))} disabled={quantity <= 1}><Minus size={10} /></button><input id="rd-quantity" type="number" min="1" max={maxQuantity} value={quantity} inputMode="numeric" onChange={e => setQuantity(Math.max(1, Math.min(maxQuantity, Number.parseInt(e.target.value, 10) || 1)))} /><button aria-label={t("storefront.product.text045")} onClick={() => setQuantity(q => Math.min(maxQuantity, q + 1))} disabled={quantity >= maxQuantity}><Plus size={10} /></button></div></div>
        </div>
        <div className="rd-sheet-actions"><div className="rd-combined-actions"><button className="rd-add" onClick={() => finish(false)} disabled={!product.active || product.stock < 1}>{t("storefront.product.text046")}</button><button className="rd-buy" onClick={() => finish(true)} disabled={!product.active || product.stock < 1}>{t("storefront.product.text037")}</button></div></div>
      </div>
    </div>}
  </div>;
}
