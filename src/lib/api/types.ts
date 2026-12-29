export type Mode = 'RETAIL' | 'WHOLESALE';

export type OrderStatus =
  | 'PENDING'
  | 'PAYMENT_SUBMITTED'
  | 'SUCCESS'
  | 'COMPLETED'
  | 'ABANDONED'
  | 'CANCELLED';

export interface ApiError {
  status: number;
  code: string;
  message: string;
  path?: string;
  details?: Record<string, unknown>;
}

export interface Page<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface SideBannerItem {
  imageUrl: string;
  link?: string;
}

export interface ShopInfo {
  shopName: string;
  siteUrl: string;
  currency: string;
  phone?: string;
  address?: string;
  facebook?: string;
  instagram?: string;
  telegram?: string;
  tiktok?: string;
  botUsername?: string;
  paymentLink?: string;
  logoUrl?: string;
  uiTemplate?: string;
  uiIntro?: string;
  sideBannersEnabled?: boolean;
  sideBannerLeftUrl?: string | null;
  sideBannerRightUrl?: string | null;
  sideBannerRight2Url?: string | null;
  sideBannerLeftLink?: string | null;
  sideBannerRightLink?: string | null;
  sideBannerRight2Link?: string | null;
  sideBannerLeftItems?: SideBannerItem[];
  sideBannerRightItems?: SideBannerItem[];
  buyEnabled?: boolean;
  wholesaleMinOrder: number;
  orderTtlMinutes: number;
}

export interface Tier {
  minBoxes: number;
  maxBoxes: number | null;
  unitPrice: number;
  originalUnitPrice?: number | null;
}

export interface ProductVariant {
  id: number;
  name: string;
  size?: string | null;
  retailPrice: number | null;
  price: number;
  stock: number;
  inStock: boolean;
}

export interface Product {
  id: number;
  name: string;
  brand: string;
  categoryId: number | null;
  categoryName: string | null;
  categorySlug: string | null;
  description: string | null;
  howToUse: string | null;
  images: string[];
  retailPrice: number;
  salePrice: number | null;
  price: number;
  discountType?: 'PERCENT' | 'PRICE' | null;
  discountValue?: number | null;
  promoEvent?: string | null;
  promoStartsAt?: string | null;
  promoEndsAt?: string | null;
  onPromotion?: boolean;
  promotionStatus?: 'NONE' | 'SCHEDULED' | 'ACTIVE' | 'EXPIRED';
  wholesalePromoEvent?: string | null;
  wholesaleDiscountPct?: number | null;
  unitsPerBox: number;
  moq: number;
  stock: number;
  inStock: boolean;
  featured: boolean;
  active: boolean;
  tiers: Tier[];
  variants?: ProductVariant[];
  wholesaleFromPrice: number;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  sortOrder: number;
  productCount: number;
}

export interface Banner {
  id: number;
  imageUrl: string;
  title: string | null;
  subtitle: string | null;
  linkUrl: string | null;
  mode: Mode | 'ALL';
  sortOrder: number;
  active: boolean;
  startsAt: string | null;
  endsAt: string | null;
}

export interface CartItemRequest {
  productId: number;
  variantId?: number | null;
  qty: number;
}

export interface PriceError {
  code: string;
  message: string;
  params?: Record<string, unknown>;
}

export interface PricedLine {
  productId: number;
  variantId?: number | null;
  variantName?: string | null;
  name: string;
  brand: string;
  image: string | null;
  qty: number;
  unit: 'pc' | 'box';
  unitsPerBox: number;
  moq: number;
  stock: number;
  baseUnitPrice: number;
  unitPrice: number;
  lineSubtotal: number;
  lineDiscount: number;
  lineTotal: number;
  stockUnits: number;
  tierLabel: string | null;
  nextTier: { minBoxes: number; unitPrice: number } | null;
  errors: PriceError[];
}

export interface CartQuote {
  mode: Mode;
  items: PricedLine[];
  itemCount: number;
  subtotal: number;
  discount: number;
  total: number;
  minimumOrderTotal: number;
  errors: PriceError[];
  valid: boolean;
}

export interface CreateOrderRequest {
  mode: Mode;
  customerName: string;
  phone: string;
  note?: string;
  items: CartItemRequest[];
}

export interface CreateOrderResponse {
  orderNumber: string;
  accessToken: string;
  total: number;
  expiresAt: string;
  telegramDeepLink: string | null;
}

export interface OrderItem {
  productId: number | null;
  productName: string;
  qty: number;
  unitsPerBox: number;
  unitPrice: number;
  subtotal: number;
}

export interface PublicOrder {
  orderNumber: string;
  status: OrderStatus;
  mode: Mode;
  customerName: string;
  phone: string;
  note: string | null;
  items: OrderItem[];
  itemCount: number;
  subtotal: number;
  discount: number;
  total: number;
  createdAt: string;
  expiresAt: string;
  paidMarkedAt: string | null;
  confirmedAt: string | null;
  completedAt: string | null;
  telegramDeepLink: string | null;
  telegramLinked: boolean;
  trackingUrl: string;
  shopName: string;
  serverTime: string;
}

export interface OrderStatusResponse {
  orderNumber: string;
  status: OrderStatus;
  expiresAt: string;
  paidMarkedAt: string | null;
  confirmedAt: string | null;
  telegramLinked: boolean;
  serverTime: string;
}

export interface PromoProductSummary {
  id: number;
  name: string;
  brand: string;
  image: string | null;
  retailPrice: number;
  computedSalePrice: number | null;
}

export type PromoApplyMode = 'RETAIL' | 'WHOLESALE' | 'BOTH';

export interface PromotionEvent {
  id: number;
  name: string;
  discountType: 'PERCENT' | 'PRICE';
  discountValue: number;
  applyMode: PromoApplyMode;
  startsAt: string | null;
  endsAt: string | null;
  enabled: boolean;
  status: 'ACTIVE' | 'SCHEDULED' | 'EXPIRED' | 'DISABLED';
  productIds: number[];
  products: PromoProductSummary[];
  createdAt: string;
  updatedAt: string;
}

export interface PromotionEventInput {
  name: string;
  discountType: 'PERCENT' | 'PRICE';
  discountValue: number;
  applyMode?: PromoApplyMode;
  startsAt?: string | null;
  endsAt?: string | null;
  enabled?: boolean;
  productIds: number[];
}

// ---------------------------------------------------------------- admin

export interface AdminInfo {
  id: number;
  email: string;
  name: string;
  mustChangePassword?: boolean;
  hasPin?: boolean;
}

export interface PinChallenge {
  pinToken: string | null;
  expiresAt: string | null;
  pinLength: number;
  requiresPin?: boolean;
  requiresOtp?: boolean;
  tokens?: TokenPair | null;
}

export interface TokenPair {
  accessToken: string;
  accessExpiresAt: string;
  refreshToken: string;
  refreshExpiresAt: string;
  admin: AdminInfo;
}

export interface OtpVerifyResult {
  requiresApproval: boolean;
  approvalToken: string | null;
  requestId: string | null;
  expiresAt: string | null;
  tokens: TokenPair | null;
}

export interface ApprovalStatusResponse {
  status: 'PENDING' | 'APPROVED' | 'DENIED' | 'EXPIRED';
  tokens: TokenPair | null;
}

export interface AdminOrderSummary {
  id: number;
  orderNumber: string;
  mode: Mode;
  status: OrderStatus;
  customerName: string;
  phone: string;
  telegramUsername: string | null;
  itemCount: number;
  total: number;
  rejectCount: number;
  hasProof: boolean;
  createdAt: string;
  expiresAt: string;
  paidMarkedAt: string | null;
  confirmedAt: string | null;
  confirmedBy: string | null;
}

export interface AdminOrderDetail extends AdminOrderSummary {
  note: string | null;
  telegramChatId: number | null;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  acceptedAt?: string | null;
  acceptedBy?: string | null;
  cancelledAt: string | null;
  completedAt: string | null;
  trackingUrl: string;
}

export interface StatsSummary {
  totalOrders: number;
  successfulCount: number;
  successfulRevenue: number;
  abandonedCount: number;
  abandonedValue: number;
  awaitingCount: number;
  awaitingValue: number;
  pendingCount: number;
  pendingValue: number;
  cancelledCount: number;
  conversionRate: number;
  averageOrderValue: number;
  retailRevenue: number;
  wholesaleRevenue: number;
  retailCount: number;
  wholesaleCount: number;
}

export interface DailyPoint {
  date: string;
  successCount: number;
  revenue: number;
  abandonedCount: number;
  abandonedValue: number;
  awaitingCount: number;
  pendingCount: number;
  cancelledCount: number;
}

export interface TopProduct {
  productId: number | null;
  name: string;
  imageUrl?: string | null;
  qty: number;
  units: number;
  revenue: number;
}

export interface Stats {
  from: string;
  to: string;
  summary: StatsSummary;
  daily: DailyPoint[];
  topProducts: TopProduct[];
}

export interface TierInput {
  minBoxes: number;
  maxBoxes?: number | null;
  unitPrice: number;
}

export interface VariantInput {
  id?: number | null;
  name: string;
  size?: string | null;
  retailPrice?: number | null;
  stock: number;
}

export interface ProductInput {
  name: string;
  brand: string;
  categoryId?: number | null;
  category?: string | null;
  description?: string | null;
  howToUse?: string | null;
  images?: string[];
  retailPrice: number;
  salePrice?: number | null;
  unitsPerBox?: number | null;
  moq?: number | null;
  stock: number;
  featured?: boolean | null;
  active?: boolean | null;
  tiers?: TierInput[];
  variants?: VariantInput[];
}

export interface RowResult {
  index: number;
  success: boolean;
  productId: number | null;
  errors: string[];
}

export interface BulkResult {
  total: number;
  saved: number;
  failed: number;
  results: RowResult[];
}

export interface LoginLog {
  id: number;
  adminId: number | null;
  email: string | null;
  ip: string;
  step: 'PASSWORD' | 'PIN';
  success: boolean;
  createdAt: string;
}

export interface BotStatus {
  enabled: boolean;
  mode: string;
  configuredUsername: string;
  tokenValid: boolean;
  botUsername: string | null;
  webhookOk: boolean;
  webhookUrl: string | null;
  pendingUpdateCount: number;
  lastErrorMessage: string | null;
  lastErrorDate: string | null;
  ownerChatCount: number;
  khqrMode: 'DYNAMIC' | 'STATIC' | 'NONE';
  status: 'OK' | 'WARNING' | 'ERROR' | 'DISABLED';
}

export interface Uploaded {
  url: string;
  originalName: string;
  size: number;
}
