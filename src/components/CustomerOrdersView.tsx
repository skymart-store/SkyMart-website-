import { useState } from 'react';
import { User } from 'firebase/auth';
import {
  CheckCircle2,
  Clock,
  PackageCheck,
  Truck,
  XCircle,
} from 'lucide-react';
import {
  formatCurrency,
  getPaymentLabel,
  getSlotLabel,
  getStatusLabel,
  Translations,
} from '../i18n';
import { cancelCustomerOrder } from '../services/firestoreService';
import { Language, Order, OrderStatus } from '../types';

interface CustomerOrdersViewProps {
  user: User | null;
  orders: Order[];
  loading: boolean;
  onOpenAuth: () => void;
  lang: Language;
  t: Translations;
}

export function StatusIcon({ status }: { status: OrderStatus }) {
  switch (status) {
    case 'pending':
      return <Clock className="w-4 h-4 text-amber-700 shrink-0" />;
    case 'confirmed':
      return <CheckCircle2 className="w-4 h-4 text-sky-700 shrink-0" />;
    case 'out_for_delivery':
      return <Truck className="w-4 h-4 text-[#14532D] shrink-0" />;
    case 'delivered':
      return <PackageCheck className="w-4 h-4 text-[#14532D] shrink-0" />;
    case 'cancelled':
      return <XCircle className="w-4 h-4 text-zinc-500 shrink-0" />;
  }
}

export function CustomerOrdersView({
  user,
  orders,
  loading,
  onOpenAuth,
  lang,
  t,
}: CustomerOrdersViewProps) {
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  if (!user) {
    return (
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <h2 className="text-2xl font-semibold text-zinc-900">{t.ordersTitle}</h2>
        <p className="text-sm text-zinc-600 max-w-md mx-auto">{t.authSubtitle}</p>
        <button
          type="button"
          onClick={onOpenAuth}
          className="min-h-[44px] px-6 py-2.5 bg-[#14532D] hover:bg-[#166534] text-white text-sm font-semibold rounded-lg transition-colors"
        >
          {t.signIn}
        </button>
      </section>
    );
  }

  const handleCancel = async (orderId: string) => {
    setCancellingId(orderId);
    try {
      await cancelCustomerOrder(orderId);
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="border-b border-zinc-200 pb-5">
        <h2 className="text-2xl md:text-3xl font-semibold text-zinc-900">{t.ordersTitle}</h2>
        <p className="text-sm text-zinc-600 mt-1">{t.ordersSubtitle}</p>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-zinc-500">
          {lang === 'bn' ? 'অর্ডার লোড হচ্ছে...' : 'Loading your orders...'}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-xl p-10 text-center text-sm text-zinc-600">
          {t.noOrdersYet}
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white border border-zinc-200 rounded-xl p-5 md:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-100">
                <div className="flex items-center gap-3 text-sm">
                  <span className="font-mono font-semibold text-zinc-900">
                    #{order.orderNumber}
                  </span>
                  <span aria-hidden="true" className="text-zinc-300">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-zinc-800">
                    <StatusIcon status={order.status} />
                    <span>{getStatusLabel(order.status, lang)}</span>
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-base font-semibold text-zinc-900 tabular-nums">
                    {formatCurrency(order.total)}
                  </span>
                  {order.status === 'pending' && (
                    <button
                      type="button"
                      disabled={cancellingId === order.id}
                      onClick={() => handleCancel(order.id)}
                      className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-red-700 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      {t.cancelOrder}
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="space-y-1.5">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${order.id}-${item.productId}-${idx}`}
                      className="flex justify-between text-zinc-700"
                    >
                      <span>
                        {lang === 'bn' ? item.nameBn : item.nameEn}
                        {item.variant ? ` (${item.variant})` : ''} × {item.quantity}
                      </span>
                      <span className="tabular-nums font-medium">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="text-xs text-zinc-600 space-y-1 md:text-right">
                  <p className="font-medium text-zinc-900">
                    {t.deliverTo}: {order.customerName} ({order.customerPhone})
                  </p>
                  <p>
                    {order.deliveryAddress.street}, {order.deliveryAddress.area},{' '}
                    {order.deliveryAddress.city} — {order.deliveryAddress.postalCode}
                  </p>
                  <p>
                    {getSlotLabel(order.deliverySlot, lang)} ·{' '}
                    {getPaymentLabel(order.paymentMethod, lang)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
