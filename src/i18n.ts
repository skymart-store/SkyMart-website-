import { DeliverySlot, Language, OrderStatus, PaymentMethod, ProductCategory } from './types';

export interface Translations {
  brand: string;
  promoBanner: string;
  navShop: string;
  navGrocery: string;
  navClothes: string;
  navOrders: string;
  navAdmin: string;
  signIn: string;
  signOut: string;
  account: string;
  bag: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCta: string;
  heroSecondaryCta: string;
  heroHighlightOne: string;
  heroHighlightTwo: string;
  heroHighlightThree: string;
  catalogTitle: string;
  catalogSubtitle: string;
  searchPlaceholder: string;
  filterAll: string;
  filterGrocery: string;
  filterClothes: string;
  categoryGrocery: string;
  categoryClothes: string;
  inStock: string;
  outOfStock: string;
  featuredLabel: string;
  addToBag: string;
  addedToBag: string;
  viewDetails: string;
  selectOption: string;
  quantity: string;
  noProductsFound: string;
  resetFilters: string;
  promiseOneTitle: string;
  promiseOneDesc: string;
  promiseTwoTitle: string;
  promiseTwoDesc: string;
  promiseThreeTitle: string;
  promiseThreeDesc: string;
  footerNote: string;
  footerRights: string;
  // Cart & Checkout
  cartTitle: string;
  cartEmptyTitle: string;
  cartEmptyDesc: string;
  continueShopping: string;
  freeDeliveryUnlocked: string;
  freeDeliveryRemaining: string;
  subtotal: string;
  deliveryFee: string;
  free: string;
  total: string;
  proceedToCheckout: string;
  checkoutTitle: string;
  backToCart: string;
  deliveryDetails: string;
  fullName: string;
  mobileNumber: string;
  streetAddress: string;
  areaLocality: string;
  city: string;
  postalCode: string;
  deliveryInstructions: string;
  deliveryInstructionsPlaceholder: string;
  deliverySlotLabel: string;
  paymentMethodLabel: string;
  placeOrder: string;
  placingOrder: string;
  signInToCheckout: string;
  orderSuccessTitle: string;
  orderSuccessDesc: string;
  viewMyOrders: string;
  // Auth Modal
  authTitle: string;
  authSubtitle: string;
  tabMobileOtp: string;
  tabGoogleSignIn: string;
  countryCode: string;
  enterMobile: string;
  sendOtp: string;
  sendingOtp: string;
  enterOtp: string;
  otpSentTo: string;
  verifyOtp: string;
  verifyingOtp: string;
  changeNumber: string;
  resendOtp: string;
  googleBtn: string;
  googleAdminHint: string;
  otpHint: string;
  // Orders
  ordersTitle: string;
  ordersSubtitle: string;
  noOrdersYet: string;
  orderLabel: string;
  cancelOrder: string;
  deliverTo: string;
  itemsCount: string;
  // Admin
  adminTitle: string;
  adminSubtitle: string;
  adminAccessDenied: string;
  adminSignInPrompt: string;
  kpiProducts: string;
  kpiOrders: string;
  kpiPending: string;
  kpiRevenue: string;
  tabProducts: string;
  tabOrders: string;
  addProduct: string;
  editProduct: string;
  seedStarterCatalog: string;
  seedingCatalog: string;
  saveProduct: string;
  cancel: string;
  delete: string;
  edit: string;
  productNameEn: string;
  productNameBn: string;
  productDescEn: string;
  productDescBn: string;
  productCategory: string;
  productPrice: string;
  productUnitEn: string;
  productUnitBn: string;
  productStock: string;
  productVariants: string;
  productImage: string;
  productFeatured: string;
  productInStock: string;
  updateStatus: string;
  allStatuses: string;
}

const en: Translations = {
  brand: 'SkyMart',
  promoBanner: 'Free home delivery on orders above ₹499 · Same-day dispatch',
  navShop: 'Shop',
  navGrocery: 'Groceries',
  navClothes: 'Clothes',
  navOrders: 'My Orders',
  navAdmin: 'Admin',
  signIn: 'OTP Login',
  signOut: 'Sign Out',
  account: 'Account',
  bag: 'Bag',
  heroTitle: 'Daily groceries & handloom clothing, brought to your doorstep.',
  heroSubtitle:
    'Shop farm-fresh produce, pantry staples, and breathable everyday apparel in English or Bengali with quick home delivery.',
  heroCta: 'Shop Collection',
  heroSecondaryCta: 'Mobile OTP Sign In',
  heroHighlightOne: '90-min Express Delivery',
  heroHighlightTwo: 'Cash or UPI at Doorstep',
  heroHighlightThree: 'Bilingual EN / বাংলা Store',
  catalogTitle: 'Curated Storefront',
  catalogSubtitle: 'Fresh market essentials and natural cotton garments.',
  searchPlaceholder: 'Search rice, mangoes, kurta, linen shirt...',
  filterAll: 'All Items',
  filterGrocery: 'Groceries',
  filterClothes: 'Clothes',
  categoryGrocery: 'Grocery',
  categoryClothes: 'Clothes',
  inStock: 'In Stock',
  outOfStock: 'Out of Stock',
  featuredLabel: 'Featured',
  addToBag: 'Add to Bag',
  addedToBag: 'Added',
  viewDetails: 'Quick View',
  selectOption: 'Select Option',
  quantity: 'Quantity',
  noProductsFound: 'No matching items found in this view.',
  resetFilters: 'Show All Items',
  promiseOneTitle: 'Home Delivery Windows',
  promiseOneDesc: 'Choose express 90-minute dispatch or scheduled morning, afternoon, and evening slots.',
  promiseTwoTitle: 'Freshness & Natural Weaves',
  promiseTwoDesc: 'Hand-sorted kitchen staples paired with breathable handloom cotton and pure linen.',
  promiseThreeTitle: 'Simple Doorstep Payment',
  promiseThreeDesc: 'Verify with mobile OTP once and pay effortlessly by Cash or UPI when your order arrives.',
  footerNote: 'Neighborhood groceries and handloom apparel.',
  footerRights: '© 2026 SkyMart. All rights reserved.',
  cartTitle: 'Your Shopping Bag',
  cartEmptyTitle: 'Your bag is empty',
  cartEmptyDesc: 'Add fresh groceries or everyday clothing to schedule home delivery.',
  continueShopping: 'Browse Store',
  freeDeliveryUnlocked: 'Free home delivery unlocked on this order.',
  freeDeliveryRemaining: 'Add {amount} more for free home delivery.',
  subtotal: 'Subtotal',
  deliveryFee: 'Home Delivery',
  free: 'Free',
  total: 'Total',
  proceedToCheckout: 'Proceed to Home Delivery',
  checkoutTitle: 'Home Delivery Checkout',
  backToCart: 'Back to Bag',
  deliveryDetails: 'Recipient & Delivery Address',
  fullName: 'Full Name',
  mobileNumber: 'Mobile Number',
  streetAddress: 'House / Flat / Street Address',
  areaLocality: 'Neighborhood / Area',
  city: 'City / Town',
  postalCode: 'PIN / Postal Code',
  deliveryInstructions: 'Delivery Note (Optional)',
  deliveryInstructionsPlaceholder: 'Gate code, landmark, or call on arrival',
  deliverySlotLabel: 'Preferred Delivery Window',
  paymentMethodLabel: 'Payment at Doorstep',
  placeOrder: 'Confirm Home Delivery Order',
  placingOrder: 'Confirming Order...',
  signInToCheckout: 'Verify Mobile OTP to Place Order',
  orderSuccessTitle: 'Order Confirmed',
  orderSuccessDesc: 'Your home delivery request has been received and is being packed.',
  viewMyOrders: 'Track Order',
  authTitle: 'Customer Sign In',
  authSubtitle: 'Sign in quickly with your mobile number OTP or Google account.',
  tabMobileOtp: 'Mobile OTP',
  tabGoogleSignIn: 'Google Account',
  countryCode: 'Code',
  enterMobile: 'Mobile Number',
  sendOtp: 'Send Verification OTP',
  sendingOtp: 'Sending OTP...',
  enterOtp: '6-Digit OTP Code',
  otpSentTo: 'Enter the 6-digit code sent to',
  verifyOtp: 'Verify & Continue',
  verifyingOtp: 'Verifying...',
  changeNumber: 'Change Number',
  resendOtp: 'Resend OTP',
  googleBtn: 'Continue with Google',
  googleAdminHint: 'Store administrators can sign in with their verified Google account.',
  otpHint: 'Standard SMS verification powered by Firebase Authentication.',
  ordersTitle: 'Your Delivery Orders',
  ordersSubtitle: 'Track real-time packing and doorstep delivery status.',
  noOrdersYet: 'You have not placed any orders yet.',
  orderLabel: 'Order',
  cancelOrder: 'Cancel Order',
  deliverTo: 'Deliver to',
  itemsCount: 'items',
  adminTitle: 'SkyMart Admin Console',
  adminSubtitle: 'Manage grocery & clothing inventory and fulfill customer delivery orders.',
  adminAccessDenied: 'Administrator sign-in is required to view this console.',
  adminSignInPrompt: 'Sign in with Admin Google Account',
  kpiProducts: 'Catalog Items',
  kpiOrders: 'Total Orders',
  kpiPending: 'Active Deliveries',
  kpiRevenue: 'Gross Revenue',
  tabProducts: 'Products',
  tabOrders: 'Customer Orders',
  addProduct: 'Add Product',
  editProduct: 'Edit Product',
  seedStarterCatalog: 'Publish Starter Catalog (6 Items)',
  seedingCatalog: 'Publishing...',
  saveProduct: 'Save Product',
  cancel: 'Cancel',
  delete: 'Delete',
  edit: 'Edit',
  productNameEn: 'Name (English)',
  productNameBn: 'Name (Bengali)',
  productDescEn: 'Description (English)',
  productDescBn: 'Description (Bengali)',
  productCategory: 'Category',
  productPrice: 'Price (₹)',
  productUnitEn: 'Unit / Size (English)',
  productUnitBn: 'Unit / Size (Bengali)',
  productStock: 'Stock Count',
  productVariants: 'Options / Sizes (comma separated)',
  productImage: 'Product Visual',
  productFeatured: 'Featured on storefront',
  productInStock: 'Available for purchase',
  updateStatus: 'Order Status',
  allStatuses: 'All Statuses',
};

const bn: Translations = {
  brand: 'স্কাইমার্ট',
  promoBanner: '₹৪৯৯-এর উপরে বিনামূল্যে হোম ডেলিভারি · দ্রুত ডেলিভারি সুবিধা',
  navShop: 'দোকান',
  navGrocery: 'মুদি ও বাজার',
  navClothes: 'পোশাক',
  navOrders: 'আমার অর্ডার',
  navAdmin: 'অ্যাডমিন',
  signIn: 'ওটিপি লগইন',
  signOut: 'লগ আউট',
  account: 'অ্যাকাউন্ট',
  bag: 'ব্যাগ',
  heroTitle: 'তাজা বাজার ও আরামদায়ক পোশাক, সরাসরি আপনার দোরগোড়ায়।',
  heroSubtitle:
    'বাংলা বা ইংরেজিতে সহজেই তাজা শাকসবজি, চাল-ডাল ও নিত্যপ্রয়োজনীয় পোশাক অর্ডার করুন দ্রুত হোম ডেলিভারিসহ।',
  heroCta: 'পণ্য দেখুন',
  heroSecondaryCta: 'মোবাইল ওটিপি লগইন',
  heroHighlightOne: '৯০ মিনিটে এক্সপ্রেস ডেলিভারি',
  heroHighlightTwo: 'হাতে পেয়ে ক্যাশ বা ইউপিআই পেমেন্ট',
  heroHighlightThree: 'বাংলা ও ইংরেজি সহজ শপিং',
  catalogTitle: 'বাছাইকৃত সম্ভার',
  catalogSubtitle: 'তাজা দৈনন্দিন মুদি সামগ্রী এবং খাঁটি সুতির পোশাক।',
  searchPlaceholder: 'চাল, আম, কুর্তা, লিনেন শার্ট খুঁজুন...',
  filterAll: 'সব পণ্য',
  filterGrocery: 'মুদি ও বাজার',
  filterClothes: 'পোশাক',
  categoryGrocery: 'মুদি ও বাজার',
  categoryClothes: 'পোশাক',
  inStock: 'স্টকে আছে',
  outOfStock: 'স্টক শেষ',
  featuredLabel: 'জনপ্রিয়',
  addToBag: 'ব্যাগে যোগ করুন',
  addedToBag: 'যোগ হয়েছে',
  viewDetails: 'বিস্তারিত',
  selectOption: 'বিকল্প বেছে নিন',
  quantity: 'পরিমাণ',
  noProductsFound: 'এই বিভাগে কোনো পণ্য পাওয়া যায়নি।',
  resetFilters: 'সব পণ্য দেখুন',
  promiseOneTitle: 'সুবিধাজনক ডেলিভারি সময়',
  promiseOneDesc: '৯০ মিনিটের এক্সপ্রেস অথবা সকাল, দুপুর ও সন্ধ্যার নির্ধারিত স্লট বেছে নিন।',
  promiseTwoTitle: 'টাকা ও গুণমানের নিশ্চয়তা',
  promiseTwoDesc: 'বাছাইকৃত সেরা রান্নাঘরের সামগ্রী এবং আরামদায়ক তাঁত ও লিনেন পোশাক।',
  promiseThreeTitle: 'সহজ ডোরস্টেপ পেমেন্ট',
  promiseThreeDesc: 'একবার মোবাইল ওটিপি যাচাই করে পণ্য হাতে পেয়ে ক্যাশ বা ইউপিআই-তে পেমেন্ট করুন।',
  footerNote: 'আপনার প্রতিবেশী বাজার ও পোশাকের নির্ভরযোগ্য ঠিকানা।',
  footerRights: '© ২০২৬ স্কাইমার্ট। সর্বস্বত্ব সংরক্ষিত।',
  cartTitle: 'আপনার শপিং ব্যাগ',
  cartEmptyTitle: 'আপনার ব্যাগ খালি',
  cartEmptyDesc: 'হোম ডেলিভারির জন্য তাজা বাজার বা পোশাক ব্যাগে যোগ করুন।',
  continueShopping: 'কেনাকাটা শুরু করুন',
  freeDeliveryUnlocked: 'এই অর্ডারে বিনামূল্যে হোম ডেলিভারি প্রযোজ্য হয়েছে।',
  freeDeliveryRemaining: 'বিনামূল্যে হোম ডেলিভারির জন্য আরও {amount} যোগ করুন।',
  subtotal: 'মোট মূল্য',
  deliveryFee: 'হোম ডেলিভারি চার্জ',
  free: 'বিনামূল্যে',
  total: 'সর্বমোট',
  proceedToCheckout: 'হোম ডেলিভারি চেকআউট',
  checkoutTitle: 'হোম ডেলিভারি তথ্য',
  backToCart: 'ব্যাগে ফিরুন',
  deliveryDetails: 'প্রাপক ও ডেলিভারির ঠিকানা',
  fullName: 'পূর্ণ নাম',
  mobileNumber: 'মোবাইল নম্বর',
  streetAddress: 'বাড়ি / ফ্ল্যাট / রাস্তার ঠিকানা',
  areaLocality: 'এলাকা / পাড়া',
  city: 'শহর',
  postalCode: 'পিন / পোস্টাল কোড',
  deliveryInstructions: 'ডেলিভারি নির্দেশনা (ঐচ্ছিক)',
  deliveryInstructionsPlaceholder: 'ল্যান্ডমার্ক বা পৌঁছানোর আগে কল করার নির্দেশ',
  deliverySlotLabel: 'পছন্দের ডেলিভারি সময়',
  paymentMethodLabel: 'পেমেন্ট পদ্ধতি',
  placeOrder: 'অর্ডার নিশ্চিত করুন',
  placingOrder: 'অর্ডার জমা হচ্ছে...',
  signInToCheckout: 'অর্ডার করতে মোবাইল ওটিপি যাচাই করুন',
  orderSuccessTitle: 'অর্ডার সফলভাবে গৃহীত হয়েছে',
  orderSuccessDesc: 'আপনার হোম ডেলিভারির অর্ডারটি প্যাকিংয়ের জন্য প্রস্তুত করা হচ্ছে।',
  viewMyOrders: 'অর্ডার ট্র্যাক করুন',
  authTitle: 'গ্রাহক লগইন',
  authSubtitle: 'মোবাইল নম্বর ওটিপি অথবা গুগল অ্যাকাউন্ট দিয়ে দ্রুত প্রবেশ করুন।',
  tabMobileOtp: 'মোবাইল ওটিপি',
  tabGoogleSignIn: 'গুগল অ্যাকাউন্ট',
  countryCode: 'কোড',
  enterMobile: 'মোবাইল নম্বর',
  sendOtp: 'ওটিপি পাঠান',
  sendingOtp: 'ওটিপি পাঠানো হচ্ছে...',
  enterOtp: '৬-অঙ্কের ওটিপি কোড',
  otpSentTo: 'এই নম্বরে পাঠানো ৬-অঙ্কের কোডটি লিখুন',
  verifyOtp: 'যাচাই করে প্রবেশ করুন',
  verifyingOtp: 'যাচাই চলছে...',
  changeNumber: 'নম্বর পরিবর্তন করুন',
  resendOtp: 'আবার ওটিপি পাঠান',
  googleBtn: 'গুগল দিয়ে চালিয়ে যান',
  googleAdminHint: 'স্টোর অ্যাডমিনরা তাদের যাচাইকৃত গুগল অ্যাকাউন্ট দিয়ে লগইন করতে পারবেন।',
  otpHint: 'ফায়ারবেস অথেন্টিকেশন দ্বারা নিরাপদ মোবাইল ওটিপি যাচাইকরণ।',
  ordersTitle: 'আপনার ডেলিভারি অর্ডারসমূহ',
  ordersSubtitle: 'রিয়েল-টাইম প্যাকিং এবং ডেলিভারির অবস্থা দেখুন।',
  noOrdersYet: 'আপনি এখনো কোনো অর্ডার করেননি।',
  orderLabel: 'অর্ডার',
  cancelOrder: 'অর্ডার বাতিল করুন',
  deliverTo: 'ডেলিভারি ঠিকানা',
  itemsCount: 'টি পণ্য',
  adminTitle: 'স্কাইমার্ট অ্যাডমিন ড্যাশবোর্ড',
  adminSubtitle: 'পণ্য তালিকা পরিচালনা করুন এবং গ্রাহকদের হোম ডেলিভারি অর্ডার আপডেট করুন।',
  adminAccessDenied: 'এই ড্যাশবোর্ড দেখার জন্য অ্যাডমিন অ্যাকাউন্টে লগইন প্রয়োজন।',
  adminSignInPrompt: 'অ্যাডমিন গুগল অ্যাকাউন্টে লগইন করুন',
  kpiProducts: 'মোট পণ্য',
  kpiOrders: 'মোট অর্ডার',
  kpiPending: 'চলমান ডেলিভারি',
  kpiRevenue: 'মোট বিক্রয়',
  tabProducts: 'পণ্য তালিকা',
  tabOrders: 'গ্রাহক অর্ডার',
  addProduct: 'নতুন পণ্য যোগ করুন',
  editProduct: 'পণ্য সম্পাদনা',
  seedStarterCatalog: 'প্রাথমিক ক্যাটালগ প্রকাশ করুন (৬টি পণ্য)',
  seedingCatalog: 'প্রকাশ করা হচ্ছে...',
  saveProduct: 'পণ্য সংরক্ষণ করুন',
  cancel: 'বাতিল',
  delete: 'মুছুন',
  edit: 'সম্পাদনা',
  productNameEn: 'নাম (ইংরেজি)',
  productNameBn: 'নাম (বাংলা)',
  productDescEn: 'বিবরণ (ইংরেজি)',
  productDescBn: 'বিবরণ (বাংলা)',
  productCategory: 'বিভাগ',
  productPrice: 'মূল্য (₹)',
  productUnitEn: 'একক / সাইজ (ইংরেজি)',
  productUnitBn: 'একক / সাইজ (বাংলা)',
  productStock: 'স্টক সংখ্যা',
  productVariants: 'সাইজ / ওজন বিকল্প (কমা দিয়ে)',
  productImage: 'পণ্যের ছবি',
  productFeatured: 'হোমপেজে প্রদর্শন করুন',
  productInStock: 'বিক্রয়ের জন্য উপলব্ধ',
  updateStatus: 'অর্ডার অবস্থা',
  allStatuses: 'সব অবস্থা',
};

export const translations: Record<Language, Translations> = { en, bn };

export function formatCurrency(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function getCategoryLabel(category: ProductCategory, lang: Language): string {
  return category === 'grocery' ? translations[lang].categoryGrocery : translations[lang].categoryClothes;
}

export function getSlotLabel(slot: DeliverySlot, lang: Language): string {
  const labels: Record<DeliverySlot, Record<Language, string>> = {
    express: { en: 'Express · Within 90 mins', bn: 'এক্সপ্রেস · ৯০ মিনিটের মধ্যে' },
    morning: { en: 'Morning · 7:00 AM – 11:00 AM', bn: 'সকাল · ৭:০০ – ১১:০০' },
    afternoon: { en: 'Afternoon · 12:00 PM – 4:00 PM', bn: 'দুপুর · ১২:০০ – ৪:০০' },
    evening: { en: 'Evening · 5:00 PM – 9:00 PM', bn: 'সন্ধ্যা · ৫:০০ – ৯:০০' },
  };
  return labels[slot][lang];
}

export function getPaymentLabel(method: PaymentMethod, lang: Language): string {
  const labels: Record<PaymentMethod, Record<Language, string>> = {
    cod: { en: 'Cash on Delivery', bn: 'ক্যাশ অন ডেলিভারি' },
    upi_on_delivery: { en: 'UPI / QR at Doorstep', bn: 'ডেলিভারির সময় ইউপিআই / কিউআর' },
  };
  return labels[method][lang];
}

export function getStatusLabel(status: OrderStatus, lang: Language): string {
  const labels: Record<OrderStatus, Record<Language, string>> = {
    pending: { en: 'Pending Confirmation', bn: 'নিশ্চিতকরণের অপেক্ষায়' },
    confirmed: { en: 'Packing Confirmed', bn: 'প্যাকিং নিশ্চিত' },
    out_for_delivery: { en: 'Out for Delivery', bn: 'ডেলিভারির পথে' },
    delivered: { en: 'Delivered', bn: 'ডেলিভারি সম্পন্ন' },
    cancelled: { en: 'Cancelled', bn: 'বাতিল হয়েছে' },
  };
  return labels[status][lang];
}
