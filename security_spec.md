# SkyMart Firestore Security Specification

## Data Invariants
1. **Catalog Integrity**: Only verified SkyMart admins can create, modify, or delete `/products/{productId}` documents. All catalog prices are positive numbers (`> 0`), stock counts are non-negative integers, and categories are restricted to `grocery` or `clothes`.
2. **PII Isolation**: Customer profiles in `/users/{userId}` (containing phone numbers, emails, and home delivery addresses) are strictly private to the owning user (`request.auth.uid == userId`) or a verified admin. Non-admins cannot list `/users`.
3. **Order Ownership & State Machine**: An authenticated, verified customer (via Phone OTP or verified Email/Google) may create `/orders/{orderId}` only with `userId == request.auth.uid`, initial `status == 'pending'`, and server-enforced `createdAt == request.time`. Customers cannot alter prices, items, or mark their own orders `delivered`; they may only cancel a `pending` order. Only admins can transition orders through `confirmed`, `out_for_delivery`, and `delivered`.
4. **Role Escalation Prevention**: Users cannot assign themselves admin privileges or insert shadow fields (`role`, `isAdmin`) into `/users/{userId}`. Admin access requires either the bootstrapped verified admin email or an existing `/admins/{uid}` record.

## The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Product Creation**: Anonymous client attempts `setDoc(/products/hack1, ...)` -> `PERMISSION_DENIED`.
2. **Non-Admin Product Price Tampering**: Signed-in customer attempts `updateDoc(/products/prod1, { price: 1 })` -> `PERMISSION_DENIED`.
3. **Cross-User Profile Read (PII Leak)**: Customer A attempts `getDoc(/users/customerB)` -> `PERMISSION_DENIED`.
4. **Profile Enumeration**: Customer A attempts `getDocs(/users)` -> `PERMISSION_DENIED`.
5. **Self-Assigned Admin Shadow Field**: Customer A attempts `setDoc(/users/customerA, { ..., isAdmin: true })` -> `PERMISSION_DENIED`.
6. **Direct Admin Record Write**: Customer A attempts `setDoc(/admins/customerA, { ... })` -> `PERMISSION_DENIED`.
7. **Order Identity Spoofing**: Customer A attempts `setDoc(/orders/ord1, { ..., userId: 'customerB' })` -> `PERMISSION_DENIED`.
8. **Order Status Shortcutting on Create**: Customer A attempts `setDoc(/orders/ord1, { ..., status: 'delivered' })` -> `PERMISSION_DENIED`.
9. **Customer Order Total Tampering**: Customer A attempts `updateDoc(/orders/ord1, { total: 0, updatedAt: serverTimestamp() })` -> `PERMISSION_DENIED`.
10. **Terminal Order Mutation**: Customer A attempts to update an order whose existing `status` is `'delivered'` -> `PERMISSION_DENIED`.
11. **Unbounded Array / Resource Poisoning**: Client attempts to create an order with `items` > 30 elements or a `productId` > 128 chars -> `PERMISSION_DENIED`.
12. **Client-Forged Timestamp**: Client attempts to create an order with a backdated `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
