import type { DateRange } from "react-day-picker";

export type OrderStatus =
  "new" | "confirmed" | "preparing" | "ready" | "delivering" | "completed";

export type PaymentMethod = "pix" | "credit_card" | "debit_card";

export type PaymentResult = "approved" | "declined";

export type ItemCategory =
  | "dresses"
  | "skirts"
  | "shirts"
  | "pants"
  | "blazers"
  | "jackets"
  | "sweatshirts"
  | "sneakers";

export interface OrderItem {
  name: string;
  size?: string;
  category: ItemCategory;
  quantity: number;
  priceInCents: number;
  photoUrl?: string;
}

export interface Order {
  id: string;
  customerName: string;
  items: OrderItem[];
  totalInCents: number;
  shippingInCents: number;
  status: OrderStatus;
  createdAt: string;
  acceptanceDeadline?: string;
  updatedAt: string;
  paymentMethod: PaymentMethod;
  paymentResult?: PaymentResult;
  deliveryArea?: string;
  deliveryAddress?: string;
  readyBy?: string;
}

export type OrdersView = "kanban" | "list";

export type OrderPeriod = "today" | "7d" | "30d" | "custom";

export interface OrderFilters {
  statuses: OrderStatus[];
  period: OrderPeriod | null;
  dateRange: DateRange | undefined;
  valueRange: [number, number];
  paymentMethods: PaymentMethod[];
  categories: ItemCategory[];
  onlyExpiring: boolean;
}
