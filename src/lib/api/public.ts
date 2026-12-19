import { publicApi } from './client';
import type {
  Banner,
  CartItemRequest,
  CartQuote,
  Category,
  CreateOrderRequest,
  CreateOrderResponse,
  Mode,
  OrderStatusResponse,
  Page,
  Product,
  PublicOrder,
  ShopInfo,
} from './types';

export interface ProductQuery {
  category?: string;
  brand?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'name' | 'featured';
  page?: number;
  size?: number;
  mode?: Mode;
}

export const shopApi = {
  info: () => publicApi.get<ShopInfo>('/shop').then((r) => r.data),

  products: (q: ProductQuery) =>
    publicApi.get<Page<Product>>('/products', { params: q }).then((r) => r.data),

  product: (id: number | string) => publicApi.get<Product>(`/products/${id}`).then((r) => r.data),

  brands: () => publicApi.get<string[]>('/products/brands').then((r) => r.data),

  categories: () => publicApi.get<Category[]>('/categories').then((r) => r.data),

  banners: (mode: Mode) => publicApi.get<Banner[]>('/banners', { params: { mode } }).then((r) => r.data),

  priceCheck: (mode: Mode, items: CartItemRequest[]) =>
    publicApi.post<CartQuote>('/cart/price-check', { mode, items }).then((r) => r.data),

  createOrder: (req: CreateOrderRequest) =>
    publicApi.post<CreateOrderResponse>('/orders', req).then((r) => r.data),

  order: (number: string, token: string) =>
    publicApi.get<PublicOrder>(`/orders/${encodeURIComponent(number)}`, { params: { t: token } }).then((r) => r.data),

  orderStatus: (number: string, token: string) =>
    publicApi
      .get<OrderStatusResponse>(`/orders/${encodeURIComponent(number)}/status`, { params: { t: token } })
      .then((r) => r.data),

  cancelOrder: (number: string, token: string) =>
    publicApi
      .post<OrderStatusResponse>(`/orders/${encodeURIComponent(number)}/cancel`, null, { params: { t: token } })
      .then((r) => r.data),
};
