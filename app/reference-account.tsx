'use client';

import {
  BadgeDollarSign,
  ChevronRight,
  ClipboardClock,
  Headphones,
  MapPin,
  MessageSquare,
  PackageCheck,
  PackagePlus,
  ShieldCheck,
  Ticket,
  Truck,
  Undo2,
  UserRoundPen,
  UsersRound,
  Wallet,
  CircleStar,
} from 'lucide-react';
import { useSiteContent } from '@/app/content-provider';
import { loginPath } from '@/lib/auth-paths';
import type { Order, User } from '../lib/server/types';
import './reference-account.css';

export type ReferenceAccountProps = {
  user: User | null;
  profile: { name: string; phone: string };
  favoritesCount: number;
  recentCount: number;
  orders: Order[];
  onNavigate: (route: string) => void;
  onOrderFilter: (status: string) => void;
};

export default function ReferenceAccount({
  user,
  profile,
  favoritesCount,
  recentCount,
  orders,
  onNavigate,
  onOrderFilter,
}: ReferenceAccountProps) {
  const {t}=useSiteContent();
  const orderLinks = [
  { status: 'pending', label: t("storefront.account.text021"), Icon: Wallet },
  { status: 'confirmed', label: t("storefront.account.text022"), Icon: ClipboardClock },
  { status: 'shipping', label: t("storefront.account.text023"), Icon: Truck },
  { status: 'completed', label: t("storefront.account.text024"), Icon: PackageCheck },
  { status: 'cancelled', label: t("storefront.account.text025"), Icon: Undo2 },
] as const;

const serviceLinks = [
  { route: 'coupons', label: t("storefront.account.text026"), Icon: Ticket },
  { route: 'products', label: t("storefront.account.text027"), Icon: UsersRound },
  { route: 'points', label: t("storefront.account.text028"), Icon: CircleStar },
  { route: 'addresses', label: t("storefront.account.text029"), Icon: MapPin },
  { route: 'account-security', label: t("storefront.account.text003"), Icon: ShieldCheck },
  { route: 'support', label: t("storefront.account.text030"), Icon: Headphones },
  { route: 'feedback', label: t("storefront.account.text031"), Icon: MessageSquare },
  { route: 'wholesale', label: t("storefront.account.text005"), Icon: BadgeDollarSign },
  { route: 'preorder', label: t("storefront.account.text007"), Icon: PackagePlus },
] as const;


  const name = profile.name || user?.displayName || t("storefront.account.text032");

  function openOrders(status: string) {
    onOrderFilter(status);
    onNavigate('orders');
  }

  return (
    <section className="ra-page" aria-label={t("storefront.account.text033")}>
      <header className="ra-header" style={{ backgroundImage: `url(${JSON.stringify(t('media.reference.accountBackground'))})` }}>
        <div className="ra-top-actions">
          <button type="button" aria-label={t("storefront.account.text034")} onClick={() => onNavigate('profile')}>
            <img src={t("media.reference.accountSettings")} alt="" />
          </button>
          <button type="button" aria-label={t("storefront.account.text035")} onClick={() => onNavigate('support')}>
            <img src={t("media.reference.accountMessage")} alt="" />
          </button>
        </div>
        <div className="ra-identity">
          <button className="ra-avatar" type="button" aria-label={t("storefront.account.text016")} onClick={() => onNavigate('profile')}>
            <img src={t("media.reference.accountAvatar")} alt="" />
          </button>
          {user ? (
            <button className="ra-name" type="button" onClick={() => onNavigate('profile')}>
              <strong>{name}</strong>
              <ChevronRight size={14} aria-hidden="true" />
              {profile.phone && <small>{profile.phone}</small>}
            </button>
          ) : (
            <a className="ra-name" href={loginPath('/#account')} target="_top">
              <strong>{name}</strong><ChevronRight size={14} aria-hidden="true" />
            </a>
          )}
          {!user && <a className="ra-login" href={loginPath('/#account')} target="_top">{t("storefront.account.text036")}</a>}
        </div>
      </header>

      <div className="ra-saved-panel">
        <button type="button" onClick={() => onNavigate('favorites')}>
          <span><img src={t("media.reference.accountFavorite")} alt="" />{t("storefront.account.text014")}</span>
          <b>{favoritesCount}</b>
        </button>
        <button type="button" onClick={() => onNavigate('history')}>
          <span><img src={t("media.reference.accountHistory")} alt="" />{t("storefront.account.text037")}</span>
          <b>{recentCount}</b>
        </button>
      </div>

      <section className="ra-orders" aria-labelledby="ra-orders-title">
        <div className="ra-panel-heading">
          <h2 id="ra-orders-title">{t("storefront.account.text038")}</h2>
          <button type="button" onClick={() => openOrders('all')}>{t("storefront.account.text039")}<ChevronRight size={13} aria-hidden="true" /></button>
        </div>
        <div className="ra-order-links">
          {orderLinks.map(({ status, label, Icon }) => {
            const count = orders.filter(order => order.status === status).length;
            return (
              <button type="button" key={status} onClick={() => openOrders(status)}>
                <span className="ra-order-icon"><Icon size={25} strokeWidth={1.35} aria-hidden="true" />{count > 0 && <b>{count > 99 ? '99+' : count}</b>}</span>
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="ra-services" aria-labelledby="ra-services-title">
        <h2 id="ra-services-title">{t("storefront.account.text040")}</h2>
        <div className="ra-service-grid">
          {serviceLinks.map(({ route, label, Icon }) => (
            <button type="button" key={route} onClick={() => onNavigate(route)}>
              <Icon size={23} strokeWidth={1.35} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
          <button type="button" onClick={() => onNavigate('profile')}>
            <UserRoundPen size={23} strokeWidth={1.35} aria-hidden="true" />
            <span>{t("storefront.account.text016")}</span>
          </button>
        </div>
      </section>
      <p className="ra-prototype">{t("storefront.account.text042")}</p>
    </section>
  );
}
