import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { Edit3, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { PRODUCT_IMAGE_PRESETS } from '../data/starterCatalog';
import {
  formatCurrency,
  getCategoryLabel,
  getPaymentLabel,
  getSlotLabel,
  getStatusLabel,
  Translations,
} from '../i18n';
import {
  deleteProduct,
  saveProduct,
  seedStarterCatalogToFirestore,
  subscribeAllOrders,
  updateOrderStatus,
} from '../services/firestoreService';
import { Language, Order, OrderStatus, Product, ProductCategory } from '../types';
import { StatusIcon } from './CustomerOrdersView';
import { ProductVisual } from './ProductVisual';

interface AdminDashboardProps {
  user: User | null;
  isAdmin: boolean;
  products: Product[];
  hasFirestoreProducts: boolean;
  onProductsChanged: () => Promise<void>;
  onOpenAdminLogin: () => void;
  lang: Language;
  t: Translations;
}

interface ProductFormState {
  id: string;
  nameEn: string;
  nameBn: string;
  descriptionEn: string;
  descriptionBn: string;
  category: ProductCategory;
  price: string;
  unitEn: string;
  unitBn: string;
  stock: string;
  variantsText: string;
  imageUrl: string;
  featured: boolean;
  inStock: boolean;
}

const EMPTY_FORM: ProductFormState = {
  id: '',
  nameEn: '',
  nameBn: '',
  descriptionEn: '',
  descriptionBn: '',
  category: 'grocery',
  price: '120',
  unitEn: '1 kg',
  unitBn: '১ কেজি',
  stock: '25',
  variantsText: '500 g, 1 kg',
  imageUrl: PRODUCT_IMAGE_PRESETS[0].value,
  featured: true,
  inStock: true,
};

export function AdminDashboard({
  user,
  isAdmin,
  products,
  hasFirestoreProducts,
  onProductsChanged,
  onOpenAdminLogin,
  lang,
  t,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'products' | 'orders'>('products');
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !isAdmin) {
      setOrders([]);
      return;
    }
    setOrdersLoading(true);
    const unsub = subscribeAllOrders(
      (list) => {
        setOrders(list);
        setOrdersLoading(false);
      },
      (err) => {
        setActionError(err.message);
        setOrdersLoading(false);
      },
    );
    return unsub;
  }, [user, isAdmin]);

  if (!user || !isAdmin) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-5">
        <h2 className="text-2xl font-semibold text-zinc-900">{t.adminTitle}</h2>
        <p className="text-sm text-zinc-600">{t.adminAccessDenied}</p>
        <button
          type="button"
          onClick={onOpenAdminLogin}
          className="min-h-[44px] px-6 py-2.5 bg-[#14532D] hover:bg-[#166534] text-white text-sm font-semibold rounded-lg transition-colors"
        >
          {t.adminSignInPrompt}
        </button>
      </section>
    );
  }

  const activeDeliveries = orders.filter(
    (o) => o.status === 'pending' || o.status === 'confirmed' || o.status === 'out_for_delivery',
  ).length;
  const grossRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total, 0);

  const openAddForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setActionError(null);
    setShowForm(true);
  };

  const openEditForm = (product: Product) => {
    setEditingId(product.id);
    setForm({
      id: product.id,
      nameEn: product.nameEn,
      nameBn: product.nameBn,
      descriptionEn: product.descriptionEn,
      descriptionBn: product.descriptionBn,
      category: product.category,
      price: String(product.price),
      unitEn: product.unitEn,
      unitBn: product.unitBn,
      stock: String(product.stock),
      variantsText: product.variants.join(', '),
      imageUrl: product.imageUrl,
      featured: product.featured,
      inStock: product.inStock,
    });
    setActionError(null);
    setShowForm(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setActionError(null);

    try {
      const slugId =
        editingId ||
        `sm-${form.category}-${form.nameEn
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 40)}-${Date.now().toString(36)}`;

      const variants = form.variantsText
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean);

      await saveProduct(
        {
          id: slugId,
          nameEn: form.nameEn,
          nameBn: form.nameBn,
          descriptionEn: form.descriptionEn,
          descriptionBn: form.descriptionBn,
          category: form.category,
          price: Number(form.price),
          unitEn: form.unitEn,
          unitBn: form.unitBn,
          imageUrl: form.imageUrl,
          stock: Number(form.stock),
          inStock: form.inStock,
          featured: form.featured,
          variants,
        },
        !editingId,
      );

      await onProductsChanged();
      setShowForm(false);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    setActionError(null);
    try {
      await deleteProduct(productId);
      setConfirmDeleteId(null);
      await onProductsChanged();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err));
    }
  };

  const handleSeedCatalog = async () => {
    setSeeding(true);
    setActionError(null);
    try {
      await seedStarterCatalogToFirestore();
      await onProductsChanged();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err));
    } finally {
      setSeeding(false);
    }
  };

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    setActionError(null);
    try {
      await updateOrderStatus(orderId, nextStatus);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err));
    }
  };

  const filteredOrders =
    statusFilter === 'all' ? orders : orders.filter((o) => o.status === statusFilter);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200 pb-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-semibold text-zinc-900">{t.adminTitle}</h2>
          <p className="text-sm text-zinc-600 mt-1">{t.adminSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!hasFirestoreProducts && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedCatalog}
              className="min-h-[42px] px-4 py-2 text-sm font-medium border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-900 rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4 text-[#14532D]" />
              <span>{seeding ? t.seedingCatalog : t.seedStarterCatalog}</span>
            </button>
          )}
          <button
            type="button"
            onClick={openAddForm}
            className="min-h-[42px] px-4 py-2 text-sm font-semibold bg-[#14532D] hover:bg-[#166534] text-white rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{t.addProduct}</span>
          </button>
        </div>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-zinc-200 rounded-xl p-5">
          <p className="text-xs text-zinc-500 font-medium">{t.kpiProducts}</p>
          <p className="text-2xl font-semibold text-zinc-900 tabular-nums mt-1.5">
            {hasFirestoreProducts ? products.length : 0}
          </p>
        </div>
        <div className="bg-white border border-zinc-200 rounded-xl p-5">
          <p className="text-xs text-zinc-500 font-medium">{t.kpiOrders}</p>
          <p className="text-2xl font-semibold text-zinc-900 tabular-nums mt-1.5">
            {orders.length}
          </p>
        </div>
        <div className="bg-white border border-zinc-200 rounded-xl p-5">
          <p className="text-xs text-zinc-500 font-medium">{t.kpiPending}</p>
          <p className="text-2xl font-semibold text-zinc-900 tabular-nums mt-1.5">
            {activeDeliveries}
          </p>
        </div>
        <div className="bg-white border border-zinc-200 rounded-xl p-5">
          <p className="text-xs text-zinc-500 font-medium">{t.kpiRevenue}</p>
          <p className="text-2xl font-semibold text-zinc-900 tabular-nums mt-1.5">
            {formatCurrency(grossRevenue)}
          </p>
        </div>
      </div>

      {actionError && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
          {actionError}
        </div>
      )}

      {/* Segmented View Switcher */}
      <div className="inline-flex p-1 bg-[#F3F1EC] rounded-lg">
        <button
          type="button"
          onClick={() => setActiveTab('products')}
          className={`min-h-[40px] px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
            activeTab === 'products'
              ? 'bg-white text-zinc-900 shadow-sm'
              : 'text-zinc-600 hover:text-zinc-900'
          }`}
        >
          {t.tabProducts}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`min-h-[40px] px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
            activeTab === 'orders'
              ? 'bg-white text-zinc-900 shadow-sm'
              : 'text-zinc-600 hover:text-zinc-900'
          }`}
        >
          {t.tabOrders} ({orders.length})
        </button>
      </div>

      {/* Products Management */}
      {activeTab === 'products' ? (
        <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
          {!hasFirestoreProducts && (
            <div className="px-5 py-3.5 bg-[#FAF9F6] border-b border-zinc-200 text-xs text-zinc-600">
              {lang === 'bn'
                ? 'বর্তমানে স্টোরফ্রন্ট প্রিভিউ ক্যাটালগ দেখাচ্ছে। ডেটাবেসে সংরক্ষণ করতে "প্রাথমিক ক্যাটালগ প্রকাশ করুন" অথবা "নতুন পণ্য যোগ করুন" বাটনে ক্লিক করুন।'
                : 'Currently previewing the bundled starter catalog. Click "Publish Starter Catalog" or "Add Product" to save products into Cloud Firestore.'}
            </div>
          )}
          <div className="divide-y divide-zinc-100">
            {products.map((product) => (
              <div
                key={product.id}
                className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-16 h-12 rounded-lg overflow-hidden border border-zinc-200 bg-[#F3F1EC] shrink-0">
                    <ProductVisual imageUrl={product.imageUrl} alt={product.nameEn} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-zinc-900 truncate">
                      {lang === 'bn' ? product.nameBn : product.nameEn}
                    </h4>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      {getCategoryLabel(product.category, lang)} ·{' '}
                      <span className="tabular-nums font-medium text-zinc-700">
                        {formatCurrency(product.price)}
                      </span>{' '}
                      · Stock: <span className="tabular-nums">{product.stock}</span>
                    </p>
                  </div>
                </div>

                {hasFirestoreProducts && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditForm(product)}
                      className="min-h-[38px] px-3 py-1.5 text-xs font-medium border border-zinc-300 rounded-lg text-zinc-700 hover:bg-zinc-50 inline-flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>{t.edit}</span>
                    </button>

                    {confirmDeleteId === product.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(product.id)}
                          className="min-h-[38px] px-3 py-1.5 text-xs font-medium bg-red-600 text-white rounded-lg hover:bg-red-700"
                        >
                          {t.delete}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[38px] px-2.5 py-1.5 text-xs text-zinc-600 hover:text-zinc-900"
                        >
                          {t.cancel}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(product.id)}
                        className="min-h-[38px] px-3 py-1.5 text-xs font-medium border border-red-200 rounded-lg text-red-700 hover:bg-red-50 inline-flex items-center gap-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{t.delete}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Status Filter */}
          <div className="flex flex-wrap gap-2">
            {(['all', 'pending', 'confirmed', 'out_for_delivery', 'delivered', 'cancelled'] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                    statusFilter === st
                      ? 'border-[#14532D] bg-[#14532D] text-white'
                      : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
                  }`}
                >
                  {st === 'all' ? t.allStatuses : getStatusLabel(st, lang)}
                </button>
              ),
            )}
          </div>

          {ordersLoading ? (
            <div className="py-10 text-center text-sm text-zinc-500">
              {lang === 'bn' ? 'অর্ডার লোড হচ্ছে...' : 'Loading customer orders...'}
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="bg-white border border-zinc-200 rounded-xl p-10 text-center text-sm text-zinc-500">
              {lang === 'bn' ? 'এই বিভাগে কোনো অর্ডার নেই।' : 'No orders matching this status.'}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white border border-zinc-200 rounded-xl p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-100">
                    <div className="flex flex-wrap items-center gap-2.5 text-sm">
                      <span className="font-mono font-semibold text-zinc-900">
                        #{order.orderNumber}
                      </span>
                      <span className="text-zinc-300">·</span>
                      <span className="font-medium text-zinc-900">{order.customerName}</span>
                      <span className="text-zinc-300">·</span>
                      <span className="text-zinc-600 tabular-nums">{order.customerPhone}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-base font-semibold text-zinc-900 tabular-nums">
                        {formatCurrency(order.total)}
                      </span>
                      <select
                        aria-label={t.updateStatus}
                        value={order.status}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value as OrderStatus)
                        }
                        className="min-h-[38px] px-3 py-1.5 text-xs font-medium bg-[#FAF9F6] border border-zinc-300 rounded-lg text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                      >
                        <option value="pending">{getStatusLabel('pending', lang)}</option>
                        <option value="confirmed">{getStatusLabel('confirmed', lang)}</option>
                        <option value="out_for_delivery">
                          {getStatusLabel('out_for_delivery', lang)}
                        </option>
                        <option value="delivered">{getStatusLabel('delivered', lang)}</option>
                        <option value="cancelled">{getStatusLabel('cancelled', lang)}</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-zinc-600">
                    <div className="space-y-1">
                      {order.items.map((item, idx) => (
                        <div key={`${order.id}-item-${idx}`} className="flex justify-between">
                          <span className="text-zinc-800">
                            {lang === 'bn' ? item.nameBn : item.nameEn}
                            {item.variant ? ` (${item.variant})` : ''} × {item.quantity}
                          </span>
                          <span className="tabular-nums font-medium text-zinc-900">
                            {formatCurrency(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-1 md:text-right">
                      <div className="inline-flex items-center gap-1.5 font-medium text-zinc-800">
                        <StatusIcon status={order.status} />
                        <span>{getStatusLabel(order.status, lang)}</span>
                      </div>
                      <p>
                        {order.deliveryAddress.street}, {order.deliveryAddress.area},{' '}
                        {order.deliveryAddress.city} — {order.deliveryAddress.postalCode}
                      </p>
                      {order.deliveryAddress.instructions && (
                        <p className="italic text-zinc-500">
                          {order.deliveryAddress.instructions}
                        </p>
                      )}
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
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl bg-white border border-zinc-200 rounded-xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200">
              <h3 className="text-lg font-semibold text-zinc-900">
                {editingId ? t.editProduct : t.addProduct}
              </h3>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              id="admin-product-form"
              onSubmit={handleSaveProduct}
              className="flex-1 overflow-y-auto p-6 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    {t.productNameEn}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={form.nameEn}
                    onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                    className="w-full min-h-[40px] px-3 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    {t.productNameBn}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={form.nameBn}
                    onChange={(e) => setForm({ ...form, nameBn: e.target.value })}
                    className="w-full min-h-[40px] px-3 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    {t.productDescEn}
                  </label>
                  <textarea
                    rows={2}
                    maxLength={600}
                    value={form.descriptionEn}
                    onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })}
                    className="w-full p-2.5 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    {t.productDescBn}
                  </label>
                  <textarea
                    rows={2}
                    maxLength={600}
                    value={form.descriptionBn}
                    onChange={(e) => setForm({ ...form, descriptionBn: e.target.value })}
                    className="w-full p-2.5 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    {t.productCategory}
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value as ProductCategory })
                    }
                    className="w-full min-h-[40px] px-3 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm"
                  >
                    <option value="grocery">{t.categoryGrocery}</option>
                    <option value="clothes">{t.categoryClothes}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    {t.productPrice}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={1000000}
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full min-h-[40px] px-3 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    {t.productStock}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100000}
                    required
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full min-h-[40px] px-3 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    {t.productUnitEn}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={form.unitEn}
                    onChange={(e) => setForm({ ...form, unitEn: e.target.value })}
                    className="w-full min-h-[40px] px-3 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    {t.productUnitBn}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={form.unitBn}
                    onChange={(e) => setForm({ ...form, unitBn: e.target.value })}
                    className="w-full min-h-[40px] px-3 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  {t.productVariants}
                </label>
                <input
                  type="text"
                  value={form.variantsText}
                  onChange={(e) => setForm({ ...form, variantsText: e.target.value })}
                  placeholder="500 g, 1 kg / S, M, L, XL"
                  className="w-full min-h-[40px] px-3 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  {t.productImage}
                </label>
                <select
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  className="w-full min-h-[40px] px-3 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm"
                >
                  {PRODUCT_IMAGE_PRESETS.map((preset) => (
                    <option key={preset.value} value={preset.value}>
                      {lang === 'bn' ? preset.labelBn : preset.labelEn}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-sm text-zinc-700">
                  <input
                    type="checkbox"
                    checked={form.inStock}
                    onChange={(e) => setForm({ ...form, inStock: e.target.checked })}
                    className="w-4 h-4 accent-[#14532D]"
                  />
                  <span>{t.productInStock}</span>
                </label>
                <label className="inline-flex items-center gap-2 text-sm text-zinc-700">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="w-4 h-4 accent-[#14532D]"
                  />
                  <span>{t.productFeatured}</span>
                </label>
              </div>
            </form>

            <div className="px-6 py-4 border-t border-zinc-200 bg-[#FAF9F6] flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="min-h-[40px] px-4 py-2 text-sm font-medium text-zinc-700 hover:text-zinc-900"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                form="admin-product-form"
                disabled={saving}
                className="min-h-[40px] px-5 py-2 bg-[#14532D] hover:bg-[#166534] disabled:opacity-60 text-white text-sm font-semibold rounded-lg"
              >
                {t.saveProduct}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
