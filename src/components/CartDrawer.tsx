import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { formatCurrency, getSlotLabel, Translations } from '../i18n';
import { createOrder, upsertUserProfile } from '../services/firestoreService';
import {
  CartItem,
  DeliverySlot,
  Language,
  Order,
  PaymentMethod,
  UserProfile,
} from '../types';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (productId: string, variant: string, delta: number) => void;
  onRemoveItem: (productId: string, variant: string) => void;
  onClearCart: () => void;
  user: User | null;
  profile: UserProfile | null;
  onOpenAuth: () => void;
  onOrderCreated: (order: Order) => void;
  lang: Language;
  t: Translations;
}

const FREE_DELIVERY_THRESHOLD = 499;
const STANDARD_DELIVERY_FEE = 40;

export function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  user,
  profile,
  onOpenAuth,
  onOrderCreated,
  lang,
  t,
}: CartDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [area, setArea] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [instructions, setInstructions] = useState('');
  const [deliverySlot, setDeliverySlot] = useState<DeliverySlot>('express');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (profile || user) {
      setFullName((prev) => prev || profile?.displayName || user?.displayName || '');
      setPhone((prev) => prev || profile?.phoneNumber || user?.phoneNumber || '');
      if (profile?.defaultAddress) {
        setStreet((prev) => prev || profile.defaultAddress?.street || '');
        setArea((prev) => prev || profile.defaultAddress?.area || '');
        setCity((prev) => prev || profile.defaultAddress?.city || '');
        setPostalCode((prev) => prev || profile.defaultAddress?.postalCode || '');
        setInstructions((prev) => prev || profile.defaultAddress?.instructions || '');
      }
    }
  }, [profile, user]);

  useEffect(() => {
    if (!isOpen && step === 'confirmed') {
      setStep('cart');
      setConfirmedOrder(null);
    }
  }, [isOpen, step]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const deliveryFee =
    items.length === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
  const total = subtotal + deliveryFee;
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onOpenAuth();
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);

    try {
      const address = {
        street: street.trim(),
        area: area.trim(),
        city: city.trim(),
        postalCode: postalCode.trim(),
        instructions: instructions.trim(),
      };

      await upsertUserProfile({
        uid: user.uid,
        displayName: fullName.trim(),
        phoneNumber: phone.trim(),
        email: user.email,
        defaultAddress: address,
      });

      const order = await createOrder({
        userId: user.uid,
        customerName: fullName.trim(),
        customerPhone: phone.trim(),
        deliveryAddress: address,
        deliverySlot,
        paymentMethod,
        items: items.map((item) => ({
          productId: item.product.id,
          nameEn: item.product.nameEn,
          nameBn: item.product.nameBn,
          category: item.product.category,
          price: item.product.price,
          quantity: item.quantity,
          variant: item.variant,
          imageUrl: item.product.imageUrl,
        })),
        subtotal,
        deliveryFee,
        total,
      });

      setConfirmedOrder(order);
      onClearCart();
      setStep('confirmed');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : lang === 'bn'
          ? 'অর্ডার জমা দিতে সমস্যা হয়েছে।'
          : 'Could not place order. Please verify your details.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-label={t.cartTitle}
    >
      <div className="w-full max-w-md bg-white h-full flex flex-col border-l border-zinc-200 shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 shrink-0">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="min-h-[40px] min-w-[40px] -ml-2 flex items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100"
                aria-label={t.backToCart}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <h2 className="text-lg font-semibold text-zinc-900">
              {step === 'cart'
                ? t.cartTitle
                : step === 'checkout'
                ? t.checkoutTitle
                : t.orderSuccessTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="py-8 space-y-6">
              <div className="flex items-center gap-3 text-[#14532D]">
                <CheckCircle2 className="w-8 h-8 shrink-0" />
                <div>
                  <p className="text-xs font-mono uppercase tracking-wide text-zinc-500">
                    {t.orderLabel} #{confirmedOrder.orderNumber}
                  </p>
                  <h3 className="text-xl font-semibold text-zinc-900">{t.orderSuccessTitle}</h3>
                </div>
              </div>
              <p className="text-sm text-zinc-600 leading-relaxed">{t.orderSuccessDesc}</p>
              <div className="bg-[#FAF9F6] border border-zinc-200 rounded-xl p-4 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-zinc-600">{t.deliverTo}</span>
                  <span className="font-medium text-zinc-900 text-right max-w-[220px]">
                    {confirmedOrder.deliveryAddress.street}, {confirmedOrder.deliveryAddress.area},{' '}
                    {confirmedOrder.deliveryAddress.city}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-600">{t.deliverySlotLabel}</span>
                  <span className="font-medium text-zinc-900">
                    {getSlotLabel(confirmedOrder.deliverySlot, lang)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-zinc-200 font-semibold text-zinc-900">
                  <span>{t.total}</span>
                  <span className="tabular-nums">{formatCurrency(confirmedOrder.total)}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onOrderCreated(confirmedOrder);
                  onClose();
                }}
                className="w-full min-h-[44px] px-4 py-2.5 bg-[#14532D] hover:bg-[#166534] text-white text-sm font-semibold rounded-lg transition-colors"
              >
                {t.viewMyOrders}
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#F3F1EC] flex items-center justify-center text-zinc-600">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-zinc-900">{t.cartEmptyTitle}</h3>
                <p className="text-sm text-zinc-600 max-w-xs">{t.cartEmptyDesc}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-5 py-2.5 bg-zinc-900 text-white text-sm font-medium rounded-lg hover:bg-zinc-800 transition-colors"
              >
                {t.continueShopping}
              </button>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-5">
              {/* Free Delivery Meter */}
              <div className="p-3.5 rounded-lg bg-[#FAF9F6] border border-zinc-200 space-y-2">
                <div className="flex items-center gap-2 text-xs font-medium text-zinc-800">
                  <Truck className="w-4 h-4 text-[#14532D] shrink-0" />
                  <span>
                    {remainingForFree === 0
                      ? t.freeDeliveryUnlocked
                      : t.freeDeliveryRemaining.replace(
                          '{amount}',
                          formatCurrency(remainingForFree),
                        )}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-zinc-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#14532D] transition-all duration-200"
                    style={{
                      width: `${Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              {/* Cart Items */}
              <div className="divide-y divide-zinc-100">
                {items.map((item) => {
                  const title = lang === 'bn' ? item.product.nameBn : item.product.nameEn;
                  return (
                    <div
                      key={`${item.product.id}-${item.variant}`}
                      className="py-4 flex gap-3.5 items-start"
                    >
                      <div className="w-20 h-16 rounded-lg overflow-hidden border border-zinc-200 shrink-0 bg-[#F3F1EC]">
                        <ProductVisual imageUrl={item.product.imageUrl} alt={title} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-semibold text-zinc-900 truncate">{title}</h4>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.product.id, item.variant)}
                            className="text-zinc-400 hover:text-red-600 p-1 -mr-1"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-zinc-500 mt-0.5">
                          {item.variant} ·{' '}
                          <span className="tabular-nums">
                            {formatCurrency(item.product.price)}
                          </span>
                        </p>
                        <div className="mt-2.5 flex items-center justify-between">
                          <div className="inline-flex items-center border border-zinc-300 rounded-lg overflow-hidden">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.product.id, item.variant, -1)}
                              className="min-w-[36px] min-h-[36px] flex items-center justify-center text-zinc-700 hover:bg-zinc-100"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.product.id, item.variant, 1)}
                              className="min-w-[36px] min-h-[36px] flex items-center justify-center text-zinc-700 hover:bg-zinc-100"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <span className="text-sm font-semibold text-zinc-900 tabular-nums">
                            {formatCurrency(item.product.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <form id="skymart-checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              {errorMsg && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
                  {errorMsg}
                </div>
              )}

              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                {t.deliveryDetails}
              </p>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    {t.fullName}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full min-h-[42px] px-3 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    {t.mobileNumber}
                  </label>
                  <input
                    type="tel"
                    required
                    minLength={6}
                    maxLength={25}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 9876543210"
                    className="w-full min-h-[42px] px-3 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    {t.streetAddress}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={200}
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    className="w-full min-h-[42px] px-3 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">
                      {t.areaLocality}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={100}
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      className="w-full min-h-[42px] px-3 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">
                      {t.city}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full min-h-[42px] px-3 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    {t.postalCode}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    maxLength={20}
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="w-full min-h-[42px] px-3 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    {t.deliveryInstructions}
                  </label>
                  <input
                    type="text"
                    maxLength={240}
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    placeholder={t.deliveryInstructionsPlaceholder}
                    className="w-full min-h-[42px] px-3 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                  />
                </div>
              </div>

              <div className="pt-2 space-y-3">
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  {t.deliverySlotLabel}
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {(['express', 'morning', 'afternoon', 'evening'] as DeliverySlot[]).map(
                    (slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setDeliverySlot(slot)}
                        className={`min-h-[42px] px-3.5 py-2 text-left text-sm rounded-lg border transition-colors ${
                          deliverySlot === slot
                            ? 'border-[#14532D] bg-[#14532D]/5 font-medium text-zinc-900'
                            : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
                        }`}
                      >
                        {getSlotLabel(slot, lang)}
                      </button>
                    ),
                  )}
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  {t.paymentMethodLabel}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['cod', 'upi_on_delivery'] as PaymentMethod[]).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`min-h-[44px] px-3 py-2 text-xs font-medium rounded-lg border transition-colors ${
                        paymentMethod === method
                          ? 'border-[#14532D] bg-[#14532D]/5 text-zinc-900'
                          : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300'
                      }`}
                    >
                      {method === 'cod'
                        ? lang === 'bn'
                          ? 'ক্যাশ অন ডেলিভারি'
                          : 'Cash on Delivery'
                        : lang === 'bn'
                        ? 'ডোরস্টেপ ইউপিআই'
                        : 'UPI at Doorstep'}
                    </button>
                  ))}
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && step !== 'confirmed' && (
          <div className="px-6 py-4 border-t border-zinc-200 bg-[#FAF9F6] space-y-3 shrink-0">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-zinc-600">
                <span>{t.subtotal}</span>
                <span className="tabular-nums">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>{t.deliveryFee}</span>
                <span className="tabular-nums">
                  {deliveryFee === 0 ? t.free : formatCurrency(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-zinc-900 pt-1.5 border-t border-zinc-200">
                <span>{t.total}</span>
                <span className="tabular-nums">{formatCurrency(total)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full min-h-[44px] px-4 py-2.5 bg-[#14532D] hover:bg-[#166534] text-white text-sm font-semibold rounded-lg transition-colors"
              >
                {t.proceedToCheckout}
              </button>
            ) : !user ? (
              <button
                type="button"
                onClick={onOpenAuth}
                className="w-full min-h-[44px] px-4 py-2.5 bg-[#14532D] hover:bg-[#166534] text-white text-sm font-semibold rounded-lg transition-colors"
              >
                {t.signInToCheckout}
              </button>
            ) : (
              <button
                type="submit"
                form="skymart-checkout-form"
                disabled={submitting}
                className="w-full min-h-[44px] px-4 py-2.5 bg-[#14532D] hover:bg-[#166534] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors"
              >
                {submitting ? t.placingOrder : t.placeOrder}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
