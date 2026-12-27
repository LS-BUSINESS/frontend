import axios from 'axios';
import { adminApi } from './client';
import { API_URL } from '../config';
import type {
  AdminInfo,
  AdminOrderDetail,
  AdminOrderSummary,
  ApprovalStatusResponse,
  Banner,
  BotStatus,
  BulkResult,
  Category,
  LoginLog,
  Mode,
  OrderStatus,
  OtpVerifyResult,
  Page,
  PinChallenge,
  Product,
  ProductInput,
  PromotionEvent,
  PromotionEventInput,
  Stats,
  TokenPair,
  Uploaded,
} from './types';

/** Login steps use plain axios with credentials so the backend can set the HttpOnly refresh cookie. */
const authClient = axios.create({
  baseURL: API_URL,
  timeout: 20000,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

export interface OrderQuery {
  status?: OrderStatus[];
  mode?: Mode;
  from?: string;
  to?: string;
  search?: string;
  sort?: 'newest' | 'oldest' | 'total_desc' | 'paid_marked' | 'confirmed_desc';
  page?: number;
  size?: number;
}

export interface AdminProductQuery {
  search?: string;
  categoryId?: number;
  active?: boolean;
  page?: number;
  size?: number;
}

export type CategoryInput = { name: string; slug?: string; sortOrder?: number };
export type BannerInput = Omit<Banner, 'id'>;

export const authApi = {
  login: (email: string, password: string) =>
    authClient.post<PinChallenge>('/admin/auth/login', { email, password }).then((r) => r.data),
  verifyPin: (pinToken: string, pin: string) =>
    authClient.post<PinChallenge>('/admin/auth/verify-pin', { pinToken, pin }).then((r) => r.data),
  verifyOtp: (pinToken: string, otp: string) =>
    authClient.post<OtpVerifyResult>('/admin/auth/verify-otp', { pinToken, otp }).then((r) => r.data),
  approvalStatus: (approvalToken: string, requestId: string) =>
    authClient.post<ApprovalStatusResponse>('/admin/auth/approval-status', { approvalToken, requestId }).then((r) => r.data),
  resendOtp: (pinToken: string) =>
    authClient.post<PinChallenge>('/admin/auth/resend-otp', { pinToken }).then((r) => r.data),
  completeSetup: (newPassword: string, newPin: string) =>
    adminApi.post<AdminInfo>('/admin/auth/complete-setup', { newPassword, newPin }).then((r) => r.data),
  logout: () => adminApi.post('/admin/auth/logout'),
  me: () => adminApi.get<AdminInfo>('/admin/auth/me').then((r) => r.data),
  changePin: (currentPin: string, password: string, newPin: string) =>
    adminApi.put('/admin/auth/pin', { currentPin, password, newPin }),
  changePassword: (currentPassword: string, newPassword: string) =>
    adminApi.put('/admin/auth/password', { currentPassword, newPassword }),
  loginLogs: (page: number, size: number) =>
    adminApi.get<Page<LoginLog>>('/admin/auth/login-logs', { params: { page, size } }).then((r) => r.data),
};

export const adminOrdersApi = {
  list: (q: OrderQuery) =>
    adminApi
      .get<Page<AdminOrderSummary>>('/admin/orders', {
        params: { ...q, status: q.status?.length ? q.status.join(',') : undefined },
      })
      .then((r) => r.data),
  detail: (id: number) => adminApi.get<AdminOrderDetail>(`/admin/orders/${id}`).then((r) => r.data),
  proof: (id: number) => adminApi.get<Blob>(`/admin/orders/${id}/proof`, { responseType: 'blob' }).then((r) => r.data),
  action: (id: number, action: 'confirm' | 'reject' | 'accept' | 'complete' | 'cancel') =>
    adminApi.post<AdminOrderDetail>(`/admin/orders/${id}/${action}`).then((r) => r.data),
};

export const adminProductsApi = {
  list: (q: AdminProductQuery) => adminApi.get<Page<Product>>('/admin/products', { params: q }).then((r) => r.data),
  get: (id: number) => adminApi.get<Product>(`/admin/products/${id}`).then((r) => r.data),
  create: (p: ProductInput) => adminApi.post<Product>('/admin/products', p).then((r) => r.data),
  update: (id: number, p: ProductInput) => adminApi.put<Product>(`/admin/products/${id}`, p).then((r) => r.data),
  setActive: (id: number, active: boolean) =>
    adminApi.patch<Product>(`/admin/products/${id}/active`, { active }).then((r) => r.data),
  remove: (id: number) => adminApi.delete(`/admin/products/${id}`),
  bulk: (rows: ProductInput[]) => adminApi.post<BulkResult>('/admin/products/bulk', rows).then((r) => r.data),
  applyPromotion: (body: {
    productIds: number[];
    discountType: 'PERCENT' | 'PRICE';
    discountValue: number;
    promoEvent?: string | null;
    promoStartsAt?: string | null;
    promoEndsAt?: string | null;
  }) => adminApi.post<Product[]>('/admin/products/promotions/apply', body).then((r) => r.data),
  clearPromotions: (productIds: number[]) =>
    adminApi.post<Product[]>('/admin/products/promotions/clear', { productIds }).then((r) => r.data),
  applyWholesaleTiers: (
    productIds: number[],
    tiers: Array<{ minBoxes: number; maxBoxes: number | null; pricingType: 'PERCENT' | 'PRICE'; value: number }>
  ) =>
    adminApi.post<Product[]>('/admin/products/wholesale-tiers/bulk', { productIds, tiers }).then((r) => r.data),
  parseImport: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return adminApi
      .post<ProductInput[]>('/admin/products/import', form, {
        params: { dryRun: true },
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },
};

export const adminPromotionsApi = {
  list: () => adminApi.get<PromotionEvent[]>('/admin/promotions').then((r) => r.data),
  create: (body: PromotionEventInput) =>
    adminApi.post<PromotionEvent>('/admin/promotions', body).then((r) => r.data),
  update: (id: number, body: PromotionEventInput) =>
    adminApi.put<PromotionEvent>(`/admin/promotions/${id}`, body).then((r) => r.data),
  setEnabled: (id: number, enabled: boolean) =>
    adminApi.patch<PromotionEvent>(`/admin/promotions/${id}/enabled`, { enabled }).then((r) => r.data),
  remove: (id: number) => adminApi.delete(`/admin/promotions/${id}`),
};

export const adminCatalogApi = {
  categories: () => adminApi.get<Category[]>('/admin/categories').then((r) => r.data),
  createCategory: (c: CategoryInput) => adminApi.post<Category>('/admin/categories', c).then((r) => r.data),
  updateCategory: (id: number, c: CategoryInput) =>
    adminApi.put<Category>(`/admin/categories/${id}`, c).then((r) => r.data),
  deleteCategory: (id: number) => adminApi.delete(`/admin/categories/${id}`),

  banners: () => adminApi.get<Banner[]>('/admin/banners').then((r) => r.data),
  createBanner: (b: BannerInput) => adminApi.post<Banner>('/admin/banners', b).then((r) => r.data),
  updateBanner: (id: number, b: BannerInput) => adminApi.put<Banner>(`/admin/banners/${id}`, b).then((r) => r.data),
  deleteBanner: (id: number) => adminApi.delete(`/admin/banners/${id}`),

  upload: (files: File[]) => {
    const form = new FormData();
    files.forEach((f) => form.append('files', f));
    return adminApi
      .post<Uploaded[]>('/admin/uploads', form, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data);
  },
};

export interface MopField {
  key: string;
  section: 'CONTACT' | 'SOCIAL' | 'TELEGRAM' | 'PAYMENT' | 'APPEARANCE' | 'SECURITY';
  type: string;
  value: string | null;
  secret: boolean;
  hasValue: boolean;
  hint: string | null;
  source: 'SAVED' | 'ENV';
}

export interface MopSettingsResponse {
  fields: MopField[];
  hasStaticKhqrImage: boolean;
  hasShopLogo: boolean;
  hasLeftSideBanner: boolean;
  hasRightSideBanner: boolean;
  hasRight2SideBanner: boolean;
  hasSeedData: boolean;
}

export const adminSettingsApi = {
  get: () => adminApi.get<MopSettingsResponse>('/admin/settings').then((r) => r.data),
  update: (values: Record<string, string>, reset: string[] = []) =>
    adminApi.put<MopSettingsResponse>('/admin/settings', { values, reset }).then((r) => r.data),
  uploadKhqrImage: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return adminApi.post<MopSettingsResponse>('/admin/settings/khqr-image', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data);
  },
  deleteKhqrImage: () => adminApi.delete<MopSettingsResponse>('/admin/settings/khqr-image').then((r) => r.data),
  fetchKhqrImageBlob: () => adminApi.get<Blob>('/admin/settings/khqr-image', { responseType: 'blob' }).then((r) => r.data),
  uploadShopLogo: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return adminApi.post<MopSettingsResponse>('/admin/settings/shop-logo', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data);
  },
  deleteShopLogo: () => adminApi.delete<MopSettingsResponse>('/admin/settings/shop-logo').then((r) => r.data),
  uploadSideBanner: (side: 'left' | 'right' | 'right2', file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return adminApi.post<MopSettingsResponse>(`/admin/settings/side-banner/${side}`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data);
  },
  deleteSideBanner: (side: 'left' | 'right' | 'right2') =>
    adminApi.delete<MopSettingsResponse>(`/admin/settings/side-banner/${side}`).then((r) => r.data),
  testTelegram: () => adminApi.post<{ sentCount: number; targetCount: number }>('/admin/settings/telegram/test').then((r) => r.data),
  removeSeedData: () => adminApi.post<{ bannersDeleted: number; productsDeleted: number; categoriesDeleted: number }>('/admin/settings/seed-data/remove').then((r) => r.data),
  restoreSeedData: () => adminApi.post<{ bannersRestored: number; productsRestored: number; categoriesRestored: number }>('/admin/settings/seed-data/restore').then((r) => r.data),
};

export const adminSecurityApi = {
  status: () => adminApi.get<{ blockedIps: string[] }>('/admin/security/status').then((r) => r.data),
  blockIp: (ip: string, reason?: string) =>
    adminApi.post<{ blockedIps: string[] }>('/admin/security/block-ip', { ip, reason }).then((r) => r.data),
  unblockIp: (ip: string) =>
    adminApi.delete<{ blockedIps: string[] }>('/admin/security/block-ip', { params: { ip } }).then((r) => r.data),
  forceLogoutAll: () =>
    adminApi.post<{ sessionsRevoked: number }>('/admin/security/force-logout').then((r) => r.data),
};

export const adminStatsApi = {
  stats: (from: string, to: string) => adminApi.get<Stats>('/admin/stats', { params: { from, to } }).then((r) => r.data),
  export: (from: string, to: string, format: 'csv' | 'xlsx') =>
    adminApi
      .get<Blob>('/admin/export', { params: { type: 'orders', from, to, format }, responseType: 'blob' })
      .then((r) => r.data),
  botStatus: () => adminApi.get<BotStatus>('/admin/telegram/status').then((r) => r.data),
};
