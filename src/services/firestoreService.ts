import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase';
import { STARTER_CATALOG } from '../data/starterCatalog';
import {
  DeliveryAddress,
  DeliverySlot,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  Product,
  UserProfile,
} from '../types';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrors';

const sanitizeId = (raw: string): string =>
  raw
    .replace(/[^a-zA-Z0-9_\-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 128) || `item-${Date.now()}`;

const clampText = (value: string, max: number): string => value.trim().slice(0, max);

export async function fetchProducts(): Promise<Product[]> {
  const path = 'products';
  try {
    const q = query(
      collection(db, path),
      where('category', 'in', ['grocery', 'clothes']),
      limit(50),
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => d.data() as Product);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const safeUid = sanitizeId(uid);
  const path = `users/${safeUid}`;
  try {
    const snap = await getDoc(doc(db, 'users', safeUid));
    return snap.exists() ? (snap.data() as UserProfile) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function upsertUserProfile(params: {
  uid: string;
  displayName: string;
  phoneNumber: string;
  email?: string | null;
  defaultAddress?: DeliveryAddress;
}): Promise<void> {
  const safeUid = sanitizeId(params.uid);
  const path = `users/${safeUid}`;
  const docRef = doc(db, 'users', safeUid);

  try {
    const existing = await getDoc(docRef);
    const cleanAddress = params.defaultAddress
      ? {
          street: clampText(params.defaultAddress.street, 200),
          area: clampText(params.defaultAddress.area, 100),
          city: clampText(params.defaultAddress.city, 80),
          postalCode: clampText(params.defaultAddress.postalCode, 20),
          ...(params.defaultAddress.instructions?.trim()
            ? { instructions: clampText(params.defaultAddress.instructions, 240) }
            : {}),
        }
      : undefined;

    if (!existing.exists()) {
      const payload: Record<string, unknown> = {
        uid: safeUid,
        displayName: clampText(params.displayName, 100),
        phoneNumber: clampText(params.phoneNumber, 25),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (params.email?.trim()) {
        payload.email = clampText(params.email, 160);
      }
      if (cleanAddress) {
        payload.defaultAddress = cleanAddress;
      }
      await setDoc(docRef, payload);
    } else {
      const prev = existing.data() as UserProfile;
      const updatePayload: Record<string, unknown> = {
        displayName: clampText(params.displayName || prev.displayName || '', 100),
        phoneNumber: clampText(params.phoneNumber || prev.phoneNumber || '', 25),
        updatedAt: serverTimestamp(),
      };
      if (params.email?.trim()) {
        updatePayload.email = clampText(params.email, 160);
      }
      if (cleanAddress) {
        updatePayload.defaultAddress = cleanAddress;
      }
      await updateDoc(docRef, updatePayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createOrder(params: {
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
}): Promise<Order> {
  const orderId = sanitizeId(`ord-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
  const orderNumber = `SM-${Math.floor(1000 + Math.random() * 9000)}`;
  const path = `orders/${orderId}`;

  const cleanItems: OrderItem[] = params.items.slice(0, 30).map((item) => ({
    productId: sanitizeId(item.productId),
    nameEn: clampText(item.nameEn, 120),
    nameBn: clampText(item.nameBn, 120),
    category: item.category,
    price: Math.max(1, Number(item.price)),
    quantity: Math.min(99, Math.max(1, Math.round(item.quantity))),
    imageUrl: clampText(item.imageUrl, 500),
    ...(item.variant?.trim() ? { variant: clampText(item.variant, 40) } : {}),
  }));

  const cleanAddress: DeliveryAddress = {
    street: clampText(params.deliveryAddress.street, 200),
    area: clampText(params.deliveryAddress.area, 100),
    city: clampText(params.deliveryAddress.city, 80),
    postalCode: clampText(params.deliveryAddress.postalCode, 20),
    ...(params.deliveryAddress.instructions?.trim()
      ? { instructions: clampText(params.deliveryAddress.instructions, 240) }
      : {}),
  };

  const payload = {
    id: orderId,
    orderNumber,
    userId: sanitizeId(params.userId),
    customerName: clampText(params.customerName, 100),
    customerPhone: clampText(params.customerPhone, 25),
    deliveryAddress: cleanAddress,
    deliverySlot: params.deliverySlot,
    paymentMethod: params.paymentMethod,
    items: cleanItems,
    subtotal: Math.max(0, Number(params.subtotal)),
    deliveryFee: Math.max(0, Number(params.deliveryFee)),
    total: Math.max(0, Number(params.total)),
    status: 'pending' as OrderStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'orders', orderId), payload);
    return {
      ...payload,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeUserOrders(
  userId: string,
  onData: (orders: Order[]) => void,
  onError: (err: Error) => void,
): () => void {
  const path = 'orders';
  const q = query(
    collection(db, path),
    where('userId', '==', sanitizeId(userId)),
    limit(30),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const orders = snapshot.docs
        .map((d) => d.data() as Order)
        .sort((a, b) => getMillis(b.createdAt) - getMillis(a.createdAt));
      onData(orders);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function cancelCustomerOrder(orderId: string): Promise<void> {
  const safeId = sanitizeId(orderId);
  const path = `orders/${safeId}`;
  try {
    await updateDoc(doc(db, 'orders', safeId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeAllOrders(
  onData: (orders: Order[]) => void,
  onError: (err: Error) => void,
): () => void {
  const path = 'orders';
  const q = query(collection(db, path), limit(50));

  return onSnapshot(
    q,
    (snapshot) => {
      const orders = snapshot.docs
        .map((d) => d.data() as Order)
        .sort((a, b) => getMillis(b.createdAt) - getMillis(a.createdAt));
      onData(orders);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  const safeId = sanitizeId(orderId);
  const path = `orders/${safeId}`;
  try {
    await updateDoc(doc(db, 'orders', safeId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveProduct(
  product: Omit<Product, 'createdAt' | 'updatedAt'>,
  isNew: boolean,
): Promise<void> {
  const safeId = sanitizeId(product.id);
  const path = `products/${safeId}`;
  const cleanVariants = product.variants
    .map((v) => clampText(v, 32))
    .filter(Boolean)
    .slice(0, 10);

  const basePayload = {
    nameEn: clampText(product.nameEn, 120),
    nameBn: clampText(product.nameBn, 120),
    descriptionEn: clampText(product.descriptionEn, 600),
    descriptionBn: clampText(product.descriptionBn, 600),
    category: product.category,
    price: Math.max(1, Math.min(1000000, Number(product.price))),
    unitEn: clampText(product.unitEn, 40),
    unitBn: clampText(product.unitBn, 40),
    imageUrl: clampText(product.imageUrl, 500),
    stock: Math.max(0, Math.min(100000, Math.round(Number(product.stock)))),
    inStock: Boolean(product.inStock),
    featured: Boolean(product.featured),
    variants: cleanVariants,
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'products', safeId), {
        id: safeId,
        ...basePayload,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'products', safeId), basePayload);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteProduct(productId: string): Promise<void> {
  const safeId = sanitizeId(productId);
  const path = `products/${safeId}`;
  try {
    await deleteDoc(doc(db, 'products', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedStarterCatalogToFirestore(): Promise<void> {
  const path = 'products';
  try {
    const batch = writeBatch(db);
    for (const item of STARTER_CATALOG) {
      const ref = doc(db, 'products', item.id);
      batch.set(ref, {
        ...item,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function getMillis(ts: unknown): number {
  if (!ts) return 0;
  if (typeof ts === 'object' && ts !== null && 'toMillis' in ts) {
    return (ts as { toMillis: () => number }).toMillis();
  }
  if (ts instanceof Date) return ts.getTime();
  return 0;
}
