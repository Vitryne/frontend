export type SalesPeriod = 7 | 14 | 30 | 90;

export interface SalesPoint {
  date: string;
  totalInCents: number;
}

export interface TopProduct {
  name: string;
  image: string;
  salesCount: number;
  revenueInCents: number;
}

export interface DashboardKpis {
  salesTodayInCents: number;
  salesTodayChangePercent: number | null;
  ordersToday: number;
  ordersTodayChange: number;
  averageTicketInCents: number;
  averageTicketChangeInCents: number | null;
  acceptanceRatePercent: number | null;
  acceptanceRateChangePercent: number | null;
  newCustomersThisMonth: number;
  averageLtvInCents: number;
  recurrencePercent: number;
}

export interface CriticalStockItem {
  name: string;
  image: string;
  size: string;
  quantity: number;
}

export interface HourlyOrders {
  hour: number;
  today: number;
  average: number;
}
