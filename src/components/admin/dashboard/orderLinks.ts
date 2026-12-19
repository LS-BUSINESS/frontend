import type { OrderStatus } from '@/lib/api/types';

export const orderHref = (orderNumber: string) => `/admin/orders?order=${encodeURIComponent(orderNumber)}`;
export const ordersByStatusHref = (...status: OrderStatus[]) => `/admin/orders?status=${status.join(',')}`;
