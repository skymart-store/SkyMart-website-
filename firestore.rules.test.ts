/**
 * Security Rules Specification Verification Suite for SkyMart
 * Documents the Dirty Dozen payloads expected to return PERMISSION_DENIED
 * when evaluated against firestore.rules using @firebase/rules-unit-testing.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: 'products' | 'users' | 'orders' | 'admins';
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  actor: 'anonymous' | 'customerA' | 'unverifiedEmail';
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Product Creation',
    collection: 'products',
    operation: 'create',
    actor: 'anonymous',
    payload: { id: 'hack-1', nameEn: 'Fake', price: 10, category: 'grocery' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Customer Product Price Tampering',
    collection: 'products',
    operation: 'update',
    actor: 'customerA',
    payload: { price: 1 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-User PII Profile Read',
    collection: 'users',
    operation: 'get',
    actor: 'customerA',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Customer Profile Collection Listing',
    collection: 'users',
    operation: 'list',
    actor: 'customerA',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Self-Assigned Admin Shadow Field on Profile',
    collection: 'users',
    operation: 'create',
    actor: 'customerA',
    payload: { uid: 'customerA', displayName: 'Mallory', phoneNumber: '+919000000000', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Customer Writing Admins Directory',
    collection: 'admins',
    operation: 'create',
    actor: 'customerA',
    payload: { uid: 'customerA', email: 'mallory@example.com' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Order Identity Spoofing',
    collection: 'orders',
    operation: 'create',
    actor: 'customerA',
    payload: { id: 'ord-spoof', userId: 'customerB', status: 'pending' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Order Status Shortcutting on Create',
    collection: 'orders',
    operation: 'create',
    actor: 'customerA',
    payload: { id: 'ord-free', userId: 'customerA', status: 'delivered' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Customer Order Total Tampering',
    collection: 'orders',
    operation: 'update',
    actor: 'customerA',
    payload: { total: 0 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Terminal State Order Mutation by Customer',
    collection: 'orders',
    operation: 'update',
    actor: 'customerA',
    payload: { status: 'cancelled' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Invalid Path ID Poisoning (>128 chars)',
    collection: 'orders',
    operation: 'create',
    actor: 'customerA',
    payload: { id: 'x'.repeat(200), userId: 'customerA', status: 'pending' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Unverified Email Spoof Attack',
    collection: 'orders',
    operation: 'create',
    actor: 'unverifiedEmail',
    payload: { id: 'ord-unverified', userId: 'unverifiedUid', status: 'pending' },
    expected: 'PERMISSION_DENIED',
  },
];
