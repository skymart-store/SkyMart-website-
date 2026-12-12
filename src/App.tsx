import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  Check,
  Menu,
  Search,
  ShoppingBag,
  User as UserIcon,
  X,
} from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { CustomerOrdersView } from './components/CustomerOrdersView';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ProductVisual } from './components/ProductVisual';
import { HERO_BANNER_IMAGE, STARTER_CATALOG } from './data/starterCatalog';
import { auth, db, testConnection } from './firebase';
import { formatCurrency, getCategoryLabel, translations } from './i18n';
import {
  fetchProducts,
  getUserProfile,
  subscribeUserOrders,
} from './services/firestoreService';
import {
  CartItem,
  Language,
  Order,
  Product,
  ProductCategory,
  UserProfile,
} from './types';

type ActiveView = 'shop' | 'orders' | 'admin';
type CategoryFilter = 'all' | ProductCategory;

const ADMIN_EMAIL = 'karmakarsourav8665@gmail.com';
const CART_STORAGE_KEY = 'skymart_cart_v1';
const LANG_STORAGE_KEY = 'skymart_lang_v1';

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'bn' ? 'bn' : 'en';
    } catch {
      return 'en';
    }
  });

  const [view, setView] = useState<ActiveView>('shop');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const [firestoreProducts, setFirestoreProducts] = useState<Product[]>([]);
  const [productsLoaded, setProductsLoaded] = useState(false);
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authDefaultTab, setAuthDefaultTab] = useState<'otp' | 'google'>('otp');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const t = translations[lang];

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore storage failure
    }
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage failure
    }
  }, [cart]);

  const loadCatalog = useCallback(async () => {
    try {
      const list = await fetchProducts();
      setFirestoreProducts(list);
    } catch (err) {
      console.error('Failed to load Firestore catalog:', err);
    } finally {
      setProductsLoaded(true);
    }
  }, []);

  useEffect(() => {
    void testConnection();
    void loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setIsAdmin(false);
        setProfile(null);
        setUserOrders([]);
        return;
      }

      // Check admin eligibility
      const matchesAdminEmail =
        nextUser.email?.toLowerCase() === ADMIN_EMAIL && nextUser.emailVerified;
      if (matchesAdminEmail) {
        setIsAdmin(true);
      } else {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
          setIsAdmin(adminSnap.exists());
        } catch {
          setIsAdmin(false);
        }
      }

      // Load customer profile
      try {
        const userProf = await getUserProfile(nextUser.uid);
        setProfile(userProf);
      } catch (err) {
        console.error('Profile load error:', err);
      }
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!authReady || !user) {
      setUserOrders([]);
      return;
    }

    setOrdersLoading(true);
    const unsub = subscribeUserOrders(
      user.uid,
      (orders) => {
        setUserOrders(orders);
        setOrdersLoading(false);
      },
      (err) => {
        console.error('Orders listener error:', err);
        setOrdersLoading(false);
      },
    );
    return unsub;
  }, [authReady, user]);

  const hasFirestoreProducts = firestoreProducts.length > 0;
  const activeCatalog = hasFirestoreProducts ? firestoreProducts : STARTER_CATALOG;

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeCatalog.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.nameEn.toLowerCase().includes(q) ||
        item.nameBn.toLowerCase().includes(q) ||
        item.descriptionEn.toLowerCase().includes(q) ||
        item.descriptionBn.toLowerCase().includes(q)
      );
    });
  }, [activeCatalog, categoryFilter, searchQuery]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const handleAddToCart = (product: Product, variant?: string, qty = 1) => {
    const resolvedVariant =
      variant ||
      product.variants[0] ||
      (lang === 'bn' ? product.unitBn : product.unitEn);

    setCart((prev) => {
      const idx = prev.findIndex(
        (c) => c.product.id === product.id && c.variant === resolvedVariant,
      );
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          quantity: Math.min(99, updated[idx].quantity + qty),
        };
        return updated;
      }
      return [...prev, { product, variant: resolvedVariant, quantity: qty }];
    });

    setRecentlyAddedId(product.id);
    setTimeout(() => {
      setRecentlyAddedId((curr) => (curr === product.id ? null : curr));
    }, 1100);
  };

  const handleUpdateQty = (productId: string, variant: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId && item.variant === variant
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (productId: string, variant: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.product.id === productId && item.variant === variant),
      ),
    );
  };

  const navigateToCategory = (cat: CategoryFilter) => {
    setView('shop');
    setCategoryFilter(cat);
    setMobileMenuOpen(false);
    setTimeout(() => {
      document.getElementById('skymart-catalog')?.scrollIntoView({ behavior: 'smooth' });
    }, 40);
  };

  const openAuthModal = (defaultTab: 'otp' | 'google' = 'otp') => {
    setAuthDefaultTab(defaultTab);
    setIsAuthOpen(true);
    setMobileMenuOpen(false);
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setMobileMenuOpen(false);
    if (view === 'admin') setView('shop');
  };

  const userDisplayLabel =
    profile?.displayName ||
    user?.displayName ||
    user?.phoneNumber ||
    user?.email ||
    t.account;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#18181B]">
      {/* Slim Non-Sticky Utility Strip */}
      <div className="bg-[#F3F1EC] border-b border-zinc-200/80 text-xs text-zinc-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <p className="truncate">{t.promoBanner}</p>
          <div className="flex items-center gap-4 shrink-0">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-1.5 py-0.5 rounded transition-colors ${
                  lang === 'en'
                    ? 'font-semibold text-zinc-900 underline underline-offset-4'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                EN
              </button>
              <span aria-hidden="true" className="text-zinc-300">
                /
              </span>
              <button
                type="button"
                onClick={() => setLang('bn')}
                className={`px-1.5 py-0.5 rounded transition-colors ${
                  lang === 'bn'
                    ? 'font-semibold text-zinc-900 underline underline-offset-4'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                বাংলা
              </button>
            </div>

            <span aria-hidden="true" className="hidden sm:inline text-zinc-300">
              |
            </span>

            {user ? (
              <div className="hidden sm:flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 text-zinc-800 font-medium max-w-[160px] truncate">
                  <UserIcon className="w-3.5 h-3.5 text-[#14532D] shrink-0" />
                  <span className="truncate">{userDisplayLabel}</span>
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="text-zinc-500 hover:text-zinc-900 underline-offset-4 hover:underline whitespace-nowrap"
                >
                  {t.signOut}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal('otp')}
                className="hidden sm:inline-flex items-center gap-1.5 font-medium text-zinc-900 hover:text-[#14532D] whitespace-nowrap"
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span>{t.signIn}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Sticky Header — Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-zinc-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single Text Wordmark */}
          <button
            type="button"
            onClick={() => {
              setView('shop');
              setCategoryFilter('all');
            }}
            className="font-display text-xl font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.brand}
          </button>

          {/* Zone 2: 5 Clean Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600">
            <button
              type="button"
              onClick={() => navigateToCategory('all')}
              className={`hover:text-zinc-900 hover:underline underline-offset-8 transition-colors whitespace-nowrap shrink-0 ${
                view === 'shop' && categoryFilter === 'all' ? 'text-zinc-900 font-semibold' : ''
              }`}
            >
              {t.navShop}
            </button>
            <button
              type="button"
              onClick={() => navigateToCategory('grocery')}
              className={`hover:text-zinc-900 hover:underline underline-offset-8 transition-colors whitespace-nowrap shrink-0 ${
                view === 'shop' && categoryFilter === 'grocery'
                  ? 'text-zinc-900 font-semibold'
                  : ''
              }`}
            >
              {t.navGrocery}
            </button>
            <button
              type="button"
              onClick={() => navigateToCategory('clothes')}
              className={`hover:text-zinc-900 hover:underline underline-offset-8 transition-colors whitespace-nowrap shrink-0 ${
                view === 'shop' && categoryFilter === 'clothes'
                  ? 'text-zinc-900 font-semibold'
                  : ''
              }`}
            >
              {t.navClothes}
            </button>
            <button
              type="button"
              onClick={() => {
                setView('orders');
                setMobileMenuOpen(false);
              }}
              className={`hover:text-zinc-900 hover:underline underline-offset-8 transition-colors whitespace-nowrap shrink-0 ${
                view === 'orders' ? 'text-zinc-900 font-semibold' : ''
              }`}
            >
              {t.navOrders}
            </button>
            <button
              type="button"
              onClick={() => {
                setView('admin');
                setMobileMenuOpen(false);
              }}
              className={`hover:text-zinc-900 hover:underline underline-offset-8 transition-colors whitespace-nowrap shrink-0 ${
                view === 'admin' ? 'text-zinc-900 font-semibold' : ''
              }`}
            >
              {t.navAdmin}
            </button>
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="min-h-[40px] px-4 py-2 bg-[#14532D] hover:bg-[#166534] text-white text-sm font-medium rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{t.bag}</span>
              <span className="tabular-nums font-semibold">({cartCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-zinc-700 hover:bg-zinc-200/60"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-zinc-200 bg-white px-4 py-4 space-y-2">
            <button
              type="button"
              onClick={() => navigateToCategory('all')}
              className="w-full min-h-[44px] px-3 text-left text-sm font-medium text-zinc-800 rounded-lg hover:bg-zinc-100"
            >
              {t.navShop}
            </button>
            <button
              type="button"
              onClick={() => navigateToCategory('grocery')}
              className="w-full min-h-[44px] px-3 text-left text-sm font-medium text-zinc-800 rounded-lg hover:bg-zinc-100"
            >
              {t.navGrocery}
            </button>
            <button
              type="button"
              onClick={() => navigateToCategory('clothes')}
              className="w-full min-h-[44px] px-3 text-left text-sm font-medium text-zinc-800 rounded-lg hover:bg-zinc-100"
            >
              {t.navClothes}
            </button>
            <button
              type="button"
              onClick={() => {
                setView('orders');
                setMobileMenuOpen(false);
              }}
              className="w-full min-h-[44px] px-3 text-left text-sm font-medium text-zinc-800 rounded-lg hover:bg-zinc-100"
            >
              {t.navOrders}
            </button>
            <button
              type="button"
              onClick={() => {
                setView('admin');
                setMobileMenuOpen(false);
              }}
              className="w-full min-h-[44px] px-3 text-left text-sm font-medium text-zinc-800 rounded-lg hover:bg-zinc-100"
            >
              {t.navAdmin}
            </button>

            <div className="pt-2 border-t border-zinc-100">
              {user ? (
                <div className="flex items-center justify-between px-3 py-2">
                  <span className="text-sm font-medium text-zinc-800 truncate">
                    {userDisplayLabel}
                  </span>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="text-sm font-medium text-red-700"
                  >
                    {t.signOut}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => openAuthModal('otp')}
                  className="w-full min-h-[44px] px-3 text-left text-sm font-semibold text-[#14532D] rounded-lg hover:bg-zinc-100"
                >
                  {t.signIn}
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {view === 'orders' ? (
          <CustomerOrdersView
            user={user}
            orders={userOrders}
            loading={ordersLoading}
            onOpenAuth={() => openAuthModal('otp')}
            lang={lang}
            t={t}
          />
        ) : view === 'admin' ? (
          <AdminDashboard
            user={user}
            isAdmin={isAdmin}
            products={activeCatalog}
            hasFirestoreProducts={hasFirestoreProducts}
            onProductsChanged={loadCatalog}
            onOpenAdminLogin={() => openAuthModal('google')}
            lang={lang}
            t={t}
          />
        ) : (
          <>
            {/* Section 1: Storefront Hero */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 lg:py-14">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                  <div className="space-y-4">
                    <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-bold tracking-tight text-zinc-900 leading-[1.14] text-balance">
                      {t.heroTitle}
                    </h1>
                    <p className="text-base sm:text-lg text-zinc-600 leading-relaxed max-w-xl">
                      {t.heroSubtitle}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        document
                          .getElementById('skymart-catalog')
                          ?.scrollIntoView({ behavior: 'smooth' })
                      }
                      className="min-h-[46px] px-6 py-3 bg-[#14532D] hover:bg-[#166534] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
                    >
                      {t.heroCta}
                    </button>

                    {!user ? (
                      <button
                        type="button"
                        onClick={() => openAuthModal('otp')}
                        className="min-h-[46px] px-5 py-3 border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-900 text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
                      >
                        {t.heroSecondaryCta}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setView('orders')}
                        className="min-h-[46px] px-5 py-3 border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-900 text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
                      >
                        {t.navOrders}
                      </button>
                    )}
                  </div>

                  <div className="pt-4 border-t border-zinc-200/80 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-600">
                    <span>{t.heroHighlightOne}</span>
                    <span aria-hidden="true" className="text-zinc-300">
                      ·
                    </span>
                    <span>{t.heroHighlightTwo}</span>
                    <span aria-hidden="true" className="text-zinc-300">
                      ·
                    </span>
                    <span>{t.heroHighlightThree}</span>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="aspect-[16/9] lg:aspect-auto lg:h-full min-h-[260px] rounded-xl overflow-hidden border border-zinc-200/80 bg-[#EFECE4]">
                    <img
                      src={HERO_BANNER_IMAGE}
                      alt="SkyMart fresh groceries and handloom cotton clothing showcase"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Catalog Workspace & 3-Column Product Grid */}
            <section
              id="skymart-catalog"
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-zinc-200/80 space-y-8"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-zinc-900">
                    {t.catalogTitle}
                  </h2>
                  <p className="text-sm text-zinc-600 mt-1">{t.catalogSubtitle}</p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="relative">
                    <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      className="w-full sm:w-64 min-h-[42px] pl-9 pr-3 bg-white border border-zinc-300 rounded-lg text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                    />
                  </div>

                  <div className="inline-flex p-1 bg-[#F3F1EC] rounded-lg shrink-0">
                    {(
                      [
                        { key: 'all', label: t.filterAll },
                        { key: 'grocery', label: t.filterGrocery },
                        { key: 'clothes', label: t.filterClothes },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setCategoryFilter(tab.key)}
                        className={`min-h-[36px] px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                          categoryFilter === tab.key
                            ? 'bg-white text-zinc-900 shadow-sm'
                            : 'text-zinc-600 hover:text-zinc-900'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {!productsLoaded && activeCatalog.length === 0 ? (
                <div className="py-16 text-center text-sm text-zinc-500">
                  {lang === 'bn' ? 'পণ্য লোড হচ্ছে...' : 'Loading SkyMart catalog...'}
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="bg-white border border-zinc-200 rounded-xl p-12 text-center space-y-4">
                  <p className="text-sm text-zinc-600">{t.noProductsFound}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setCategoryFilter('all');
                      setSearchQuery('');
                    }}
                    className="min-h-[40px] px-4 py-2 text-xs font-medium bg-zinc-900 text-white rounded-lg hover:bg-zinc-800"
                  >
                    {t.resetFilters}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                  {filteredProducts.map((product) => {
                    const title = lang === 'bn' ? product.nameBn : product.nameEn;
                    const desc =
                      lang === 'bn' ? product.descriptionBn : product.descriptionEn;
                    const unit = lang === 'bn' ? product.unitBn : product.unitEn;
                    const isJustAdded = recentlyAddedId === product.id;

                    return (
                      <article
                        key={product.id}
                        className="group bg-white border border-zinc-200/90 rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="aspect-[4/3] w-full bg-[#F3F1EC] overflow-hidden text-left cursor-pointer"
                        >
                          <ProductVisual
                            imageUrl={product.imageUrl}
                            alt={title}
                            className="w-full h-full transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        </button>

                        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                          <div className="space-y-2">
                            <div className="text-xs text-zinc-500 flex items-center gap-2">
                              <span className="uppercase tracking-wider font-medium">
                                {getCategoryLabel(product.category, lang)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{unit}</span>
                              {!product.inStock && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-red-600 font-medium">
                                    {t.outOfStock}
                                  </span>
                                </>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => setSelectedProduct(product)}
                              className="text-left block"
                            >
                              <h3 className="text-base font-semibold text-zinc-900 leading-snug group-hover:text-[#14532D] transition-colors">
                                {title}
                              </h3>
                            </button>

                            <p className="text-sm text-zinc-600 line-clamp-2 leading-relaxed">
                              {desc}
                            </p>
                          </div>

                          <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-3">
                            <span className="text-base font-semibold text-zinc-900 tabular-nums">
                              {formatCurrency(product.price)}
                            </span>

                            <button
                              type="button"
                              disabled={!product.inStock}
                              onClick={() => handleAddToCart(product)}
                              className={`min-h-[40px] px-4 py-2 text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
                                isJustAdded
                                  ? 'bg-zinc-900 text-white'
                                  : 'bg-[#14532D] hover:bg-[#166534] disabled:bg-zinc-300 text-white'
                              }`}
                            >
                              {isJustAdded ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>{t.addedToBag}</span>
                                </>
                              ) : (
                                <span>{product.inStock ? t.addToBag : t.outOfStock}</span>
                              )}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Section 3: Home Delivery & Craftsmanship Promise */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-zinc-200/80">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                <div className="space-y-2">
                  <p className="text-xs font-mono text-zinc-500">01</p>
                  <h3 className="text-base font-semibold text-zinc-900">{t.promiseOneTitle}</h3>
                  <p className="text-sm text-zinc-600 leading-relaxed">{t.promiseOneDesc}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-mono text-zinc-500">02</p>
                  <h3 className="text-base font-semibold text-zinc-900">{t.promiseTwoTitle}</h3>
                  <p className="text-sm text-zinc-600 leading-relaxed">{t.promiseTwoDesc}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-mono text-zinc-500">03</p>
                  <h3 className="text-base font-semibold text-zinc-900">{t.promiseThreeTitle}</h3>
                  <p className="text-sm text-zinc-600 leading-relaxed">{t.promiseThreeDesc}</p>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-zinc-200 bg-[#F3F1EC] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <span className="font-display text-lg font-bold text-zinc-900">{t.brand}</span>
            <p className="text-xs text-zinc-600">{t.footerNote}</p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-zinc-600">
            <button
              type="button"
              onClick={() => navigateToCategory('grocery')}
              className="hover:text-zinc-900"
            >
              {t.navGrocery}
            </button>
            <button
              type="button"
              onClick={() => navigateToCategory('clothes')}
              className="hover:text-zinc-900"
            >
              {t.navClothes}
            </button>
            <button
              type="button"
              onClick={() => setView('orders')}
              className="hover:text-zinc-900"
            >
              {t.navOrders}
            </button>
            <button
              type="button"
              onClick={() => setView('admin')}
              className="hover:text-zinc-900"
            >
              {t.navAdmin}
            </button>
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
              className="font-medium text-zinc-900 hover:underline"
            >
              {lang === 'en' ? 'বাংলায় দেখুন' : 'View in English'}
            </button>
            <span>{t.footerRights}</span>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={(prod, variant, qty) => {
          handleAddToCart(prod, variant, qty);
        }}
        lang={lang}
        t={t}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCart([])}
        user={user}
        profile={profile}
        onOpenAuth={() => openAuthModal('otp')}
        onOrderCreated={() => setView('orders')}
        lang={lang}
        t={t}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        lang={lang}
        t={t}
        defaultTab={authDefaultTab}
      />
    </div>
  );
}
