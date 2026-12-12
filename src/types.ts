export type Language = 'en' | 'bn';

export type ProductCategory = 'grocery' | 'clothes';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export type DeliverySlot = 'express' | 'morning' | 'afternoon' | 'evening';

export type PaymentMethod = 'cod' | 'upi_on_delivery';

export interface Product {
  id: string;
  nameEn: string;
  nameBn: string;
  descriptionEn: string;
  descriptionBn: string;
  category: ProductCategory;
  price: number;
  unitEn: string;
  unitBn: string;
  imageUrl: string;
  stock: number;
  inStock: boolean;
  featured: boolean;
  variants: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CartItem {
  product: Product;
  variant: string;
  quantity: number;
}

export interface DeliveryAddress {
  street: string;
  area: string;
  city: string;
  postalCode: string;
  instructions?: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  phoneNumber: string;
  email?: string;
  defaultAddress?: DeliveryAddress;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderItem {
  productId: string;
  nameEn: string;
  nameBn: string;
  category: ProductCategory;
  price: number;
  quantity: number;
  variant?: string;
  imageUrl: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: DeliveryAddress;
  deliverySlot: DeliverySlot;
  paymentMethod: PaymentMethod;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}
