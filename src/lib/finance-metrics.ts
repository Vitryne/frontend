import type {
  DailyReceipt,
  FinanceSummary,
  Payout,
} from "@/components/features/panel/finance/types";
import type { OrderResponseDTO } from "@/interfaces/orders-interface";
import { daysAgo, toDayKey } from "@/lib/dashboard-metrics";
import { isCanceledOrder, toFrontendOrderStatus } from "@/lib/orders-mapper";

export const COMMISSION_RATE = 0.12;

const PAYOUT_DELAY_DAYS = 2;
const RECEIPT_DAYS = 7;
const PAYOUT_HISTORY_DAYS = 30;

const toCents = (value?: number | null) => Math.round((value ?? 0) * 100);

const isDelivered = (order: OrderResponseDTO) =>
  !isCanceledOrder(order) &&
  toFrontendOrderStatus(order.status) === "completed";

const deliveredAt = (order: OrderResponseDTO) =>
  new Date(order.updatedAt || order.createdAt);

const commissionOf = (order: OrderResponseDTO) =>
  Math.round(toCents(order.itemsSubtotal) * COMMISSION_RATE);

const sumTotal = (orders: OrderResponseDTO[]) =>
  orders.reduce((total, order) => total + toCents(order.totalAmount), 0);

const averageTicket = (orders: OrderResponseDTO[]) =>
  orders.length > 0 ? Math.round(sumTotal(orders) / orders.length) : 0;

const getPayoutDate = (order: OrderResponseDTO) => {
  const date = deliveredAt(order);
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + PAYOUT_DELAY_DAYS);

  return toDayKey(date);
};

export const buildFinanceSummary = (
  orders: OrderResponseDTO[],
): FinanceSummary => {
  const delivered = orders.filter(isDelivered);
  const today = toDayKey(new Date());

  const monthStart = daysAgo(0);
  monthStart.setDate(1);

  const previousStart = new Date(monthStart);
  previousStart.setMonth(previousStart.getMonth() - 1);

  const previousEnd = new Date();
  previousEnd.setMonth(previousEnd.getMonth() - 1);

  const thisMonth = delivered.filter(
    (order) => deliveredAt(order) >= monthStart,
  );
  const previousPeriod = delivered.filter((order) => {
    const date = deliveredAt(order);
    return date >= previousStart && date < previousEnd;
  });

  const received = sumTotal(thisMonth);
  const previousReceived = sumTotal(previousPeriod);

  return {
    receivedThisMonthInCents: received,
    receivedChangePercent:
      previousReceived > 0
        ? Math.round(((received - previousReceived) / previousReceived) * 100)
        : null,
    commissionsInCents: thisMonth.reduce(
      (total, order) => total + commissionOf(order),
      0,
    ),
    averageCommissionPercent: Math.round(COMMISSION_RATE * 100),
    averageTicketInCents: averageTicket(thisMonth),
    averageTicketChangeInCents:
      thisMonth.length > 0 && previousPeriod.length > 0
        ? averageTicket(thisMonth) - averageTicket(previousPeriod)
        : null,
    pendingPayoutsInCents: delivered
      .filter((order) => getPayoutDate(order) > today)
      .reduce(
        (total, order) =>
          total + toCents(order.totalAmount) - commissionOf(order),
        0,
      ),
  };
};

export const buildDailyReceipts = (
  orders: OrderResponseDTO[],
): DailyReceipt[] => {
  const totals = new Map<string, number>();

  orders.filter(isDelivered).forEach((order) => {
    const dayKey = toDayKey(deliveredAt(order));
    totals.set(dayKey, (totals.get(dayKey) ?? 0) + toCents(order.totalAmount));
  });

  return Array.from({ length: RECEIPT_DAYS }, (_, index) => {
    const date = toDayKey(daysAgo(RECEIPT_DAYS - 1 - index));
    return { date, totalInCents: totals.get(date) ?? 0 };
  });
};

export const buildPayouts = (orders: OrderResponseDTO[]): Payout[] => {
  const today = toDayKey(new Date());
  const from = daysAgo(PAYOUT_HISTORY_DAYS - 1);
  const payouts = new Map<string, Payout>();

  orders
    .filter((order) => isDelivered(order) && deliveredAt(order) >= from)
    .forEach((order) => {
      const date = getPayoutDate(order);
      const current = payouts.get(date) ?? {
        date,
        ordersCount: 0,
        grossInCents: 0,
        commissionInCents: 0,
        status: date <= today ? "paid" : "scheduled",
      };

      payouts.set(date, {
        ...current,
        ordersCount: current.ordersCount + 1,
        grossInCents: current.grossInCents + toCents(order.totalAmount),
        commissionInCents: current.commissionInCents + commissionOf(order),
      });
    });

  return [...payouts.values()].sort((a, b) => b.date.localeCompare(a.date));
};
