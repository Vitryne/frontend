import type {
  CriticalStockItem,
  DashboardKpis,
  HourlyOrders,
  SalesPoint,
  TopProduct,
} from "@/components/features/panel/dashboard/types";
import type { Product } from "@/components/features/panel/products/types";
import type { OrderResponseDTO } from "@/interfaces/orders-interface";
import { isCanceledOrder, toFrontendOrderStatus } from "@/lib/orders-mapper";
import { DEFAULT_PRODUCT_IMAGE_URL } from "@/lib/product-mapper";

const toCents = (value?: number | null) => Math.round((value ?? 0) * 100);

export const toDayKey = (date: Date) => {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${date.getFullYear()}-${month}-${day}`;
};

export const daysAgo = (days: number) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - days);

  return date;
};

export const isSale = (order: OrderResponseDTO) =>
  !isCanceledOrder(order) && toFrontendOrderStatus(order.status) !== "new";

const createdOn = (orders: OrderResponseDTO[], dayKey: string) =>
  orders.filter((order) => toDayKey(new Date(order.createdAt)) === dayKey);

const sumTotal = (orders: OrderResponseDTO[]) =>
  orders.reduce((total, order) => total + toCents(order.totalAmount), 0);

const averageTicket = (orders: OrderResponseDTO[]) =>
  orders.length > 0 ? Math.round(sumTotal(orders) / orders.length) : 0;

const acceptanceRate = (orders: OrderResponseDTO[], from: Date, to: Date) => {
  const decided = orders.filter((order) => {
    const createdAt = new Date(order.createdAt);
    if (createdAt < from || createdAt >= to) return false;
    if (isSale(order)) return true;

    const canceledBy = order.cancellation?.canceledBy;
    return canceledBy === "STORE" || canceledBy === "SYSTEM";
  });

  if (decided.length === 0) return null;

  return Math.round((decided.filter(isSale).length / decided.length) * 100);
};

export const buildKpis = (orders: OrderResponseDTO[]): DashboardKpis => {
  const today = toDayKey(new Date());
  const yesterday = toDayKey(daysAgo(1));
  const sales = orders.filter(isSale);

  const salesToday = createdOn(sales, today);
  const salesYesterday = createdOn(sales, yesterday);
  const salesTodayInCents = sumTotal(salesToday);
  const salesYesterdayInCents = sumTotal(salesYesterday);

  const ordersToday = createdOn(orders, today).length;
  const ordersYesterday = createdOn(orders, yesterday).length;

  const currentRate = acceptanceRate(orders, daysAgo(30 - 1), daysAgo(-1));
  const previousRate = acceptanceRate(
    orders,
    daysAgo(30 * 2 - 1),
    daysAgo(30 - 1),
  );

  const firstSaleByCustomer = new Map<number, Date>();
  const salesByCustomer = new Map<number, number>();

  sales.forEach((order) => {
    const createdAt = new Date(order.createdAt);
    const firstSale = firstSaleByCustomer.get(order.userId);

    if (!firstSale || createdAt < firstSale) {
      firstSaleByCustomer.set(order.userId, createdAt);
    }

    salesByCustomer.set(
      order.userId,
      (salesByCustomer.get(order.userId) ?? 0) + 1,
    );
  });

  const monthStart = daysAgo(0);
  monthStart.setDate(1);

  const customers = salesByCustomer.size;
  const recurringCustomers = [...salesByCustomer.values()].filter(
    (count) => count > 1,
  ).length;

  return {
    salesTodayInCents,
    salesTodayChangePercent:
      salesYesterdayInCents > 0
        ? Math.round(
            ((salesTodayInCents - salesYesterdayInCents) /
              salesYesterdayInCents) *
              100,
          )
        : null,
    ordersToday,
    ordersTodayChange: ordersToday - ordersYesterday,
    averageTicketInCents: averageTicket(salesToday),
    averageTicketChangeInCents:
      salesToday.length > 0 && salesYesterday.length > 0
        ? averageTicket(salesToday) - averageTicket(salesYesterday)
        : null,
    acceptanceRatePercent: currentRate,
    acceptanceRateChangePercent:
      currentRate !== null && previousRate !== null
        ? currentRate - previousRate
        : null,
    newCustomersThisMonth: [...firstSaleByCustomer.values()].filter(
      (firstSale) => firstSale >= monthStart,
    ).length,
    averageLtvInCents:
      customers > 0 ? Math.round(sumTotal(sales) / customers) : 0,
    recurrencePercent:
      customers > 0 ? Math.round((recurringCustomers / customers) * 100) : 0,
  };
};

export const buildSalesSeries = (orders: OrderResponseDTO[]): SalesPoint[] => {
  const totals = new Map<string, number>();

  orders.filter(isSale).forEach((order) => {
    const dayKey = toDayKey(new Date(order.createdAt));
    totals.set(dayKey, (totals.get(dayKey) ?? 0) + toCents(order.totalAmount));
  });

  return Array.from({ length: 90 }, (_, index) => {
    const date = toDayKey(daysAgo(90 - 1 - index));
    return { date, totalInCents: totals.get(date) ?? 0 };
  });
};

export const buildTopProducts = (
  orders: OrderResponseDTO[],
  products: Product[],
): TopProduct[] => {
  const from = daysAgo(30 - 1);
  const ranking = new Map<string, TopProduct>();

  orders
    .filter((order) => isSale(order) && new Date(order.createdAt) >= from)
    .forEach((order) =>
      order.items.forEach((item) => {
        const current = ranking.get(item.productName) ?? {
          name: item.productName,
          image:
            products.find((product) => product.name === item.productName)
              ?.image ?? DEFAULT_PRODUCT_IMAGE_URL,
          salesCount: 0,
          revenueInCents: 0,
        };

        ranking.set(item.productName, {
          ...current,
          salesCount: current.salesCount + item.quantity,
          revenueInCents: current.revenueInCents + toCents(item.subtotal),
        });
      }),
    );

  return [...ranking.values()]
    .sort(
      (a, b) =>
        b.salesCount - a.salesCount || b.revenueInCents - a.revenueInCents,
    )
    .slice(0, 4);
};

export const buildCriticalStock = (products: Product[]): CriticalStockItem[] =>
  products
    .filter((product) => product.active)
    .flatMap((product) =>
      product.stock
        .filter((stock) => stock.quantity <= product.stockAlertThreshold)
        .map((stock) => ({
          name: product.name,
          image: product.image,
          size: stock.size,
          quantity: stock.quantity,
        })),
    )
    .sort((a, b) => a.quantity - b.quantity)
    .slice(0, 4);

export const buildHourlyOrders = (
  orders: OrderResponseDTO[],
): HourlyOrders[] => {
  const today = toDayKey(new Date());
  const todayStart = daysAgo(0);
  const averageFrom = daysAgo(30);

  return Array.from({ length: 18 - 9 + 1 }, (_, index) => {
    const hour = 9 + index;
    const inHour = orders.filter(
      (order) => new Date(order.createdAt).getHours() === hour,
    );
    const pastCount = inHour.filter((order) => {
      const createdAt = new Date(order.createdAt);
      return createdAt >= averageFrom && createdAt < todayStart;
    }).length;

    return {
      hour,
      today: createdOn(inHour, today).length,
      average: Math.round((pastCount / 30) * 10) / 10,
    };
  });
};
