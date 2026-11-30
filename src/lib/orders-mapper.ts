import type {
  ItemCategory,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  PaymentResult,
} from "@/components/features/panel/orders/types";
import {
  BackendOrderStatus,
  BackendPaymentMethod,
  DeliveryAddressDTO,
  OrderItemResponseDTO,
  OrderResponseDTO,
} from "@/interfaces/orders-interface";

const READY_IN_MINUTES = 30;

const addMinutes = (isoDate: string, minutes: number): string => {
  const baseTime = new Date(isoDate).getTime();
  const timestamp = Number.isNaN(baseTime) ? Date.now() : baseTime;
  return new Date(timestamp + minutes * 60_000).toISOString();
};

const toCents = (value?: number | null) => Math.round((value ?? 0) * 100);

export const parseOrderId = (orderId: string): number | null => {
  const digits = orderId.replace(/\D/g, "");
  if (!digits) return null;
  const parsed = Number(digits);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
};

export const toFrontendOrderStatus = (
  status: BackendOrderStatus | string,
): OrderStatus => {
  switch (status.toUpperCase()) {
    case BackendOrderStatus.AWAITING_ACCEPTANCE:
      return "new";
    case BackendOrderStatus.CONFIRMED:
      return "confirmed";
    case BackendOrderStatus.PREPARING:
      return "preparing";
    case BackendOrderStatus.READY_FOR_PICKUP:
      return "ready";
    case BackendOrderStatus.OUT_FOR_DELIVERY:
      return "delivering";
    case BackendOrderStatus.DELIVERED:
      return "completed";
    default:
      return "confirmed";
  }
};

export const toBackendOrderStatus = (
  status: OrderStatus,
): BackendOrderStatus => {
  switch (status) {
    case "new":
      return BackendOrderStatus.AWAITING_ACCEPTANCE;
    case "confirmed":
      return BackendOrderStatus.CONFIRMED;
    case "preparing":
      return BackendOrderStatus.PREPARING;
    case "ready":
      return BackendOrderStatus.READY_FOR_PICKUP;
    case "delivering":
      return BackendOrderStatus.OUT_FOR_DELIVERY;
    case "completed":
      return BackendOrderStatus.DELIVERED;
  }
};

export const inferItemCategory = (productName: string): ItemCategory => {
  const lower = productName.toLowerCase();
  if (lower.includes("vestido")) return "dresses";
  if (lower.includes("saia")) return "skirts";
  if (lower.includes("camisa") || lower.includes("camiseta")) return "shirts";
  if (lower.includes("calça") || lower.includes("calca")) return "pants";
  if (lower.includes("blazer")) return "blazers";
  if (lower.includes("jaqueta")) return "jackets";
  if (lower.includes("moletom")) return "sweatshirts";
  if (
    lower.includes("tênis") ||
    lower.includes("tenis") ||
    lower.includes("sapato")
  ) {
    return "sneakers";
  }
  return "shirts";
};

export const toFrontendPaymentMethod = (
  method?: BackendPaymentMethod | string,
): PaymentMethod => {
  if (!method) return "pix";
  switch (method.toUpperCase()) {
    case "PIX":
      return "pix";
    case "DEBIT_CARD":
      return "debit_card";
    default:
      return "credit_card";
  }
};

const toFrontendPaymentResult = (
  result?: PaymentResult | string,
): PaymentResult | undefined => {
  if (!result) return undefined;
  return result.toUpperCase() === "DECLINED" ? "declined" : "approved";
};

export const toOrderItems = (
  items: OrderItemResponseDTO[] = [],
): OrderItem[] => {
  if (items.length === 0) {
    return [
      {
        name: "Pedido sem itens",
        category: "shirts",
        quantity: 0,
        priceInCents: 0,
      },
    ];
  }

  return items.map((item) => ({
    name: item.productName,
    size: item.size || undefined,
    category: inferItemCategory(item.productName),
    quantity: Math.max(1, item.quantity || 1),
    priceInCents: toCents(item.unitPrice),
    photoUrl: item.photoUrl || undefined,
  }));
};

const toDeliveryAddress = (address?: DeliveryAddressDTO | null) => {
  if (!address) return undefined;

  const street = [address.street, address.number].filter(Boolean).join(", ");
  const cityState = [address.city, address.state].filter(Boolean).join("/");
  const parts = [
    street,
    address.complement,
    address.neighborhood,
    cityState,
    address.zipCode && `CEP ${address.zipCode}`,
  ].filter(Boolean);

  return parts.length > 0 ? parts.join(" - ") : undefined;
};

const toDeliveryArea = (address?: DeliveryAddressDTO | null) => {
  if (!address) return undefined;

  const parts = [address.neighborhood, address.city].filter(Boolean);

  return parts.length > 0 ? parts.join(" - ") : undefined;
};

export const getStatusTrackingFields = (
  status: OrderStatus,
  referenceDate: string,
): Partial<Order> =>
  status === "confirmed" || status === "preparing"
    ? { readyBy: addMinutes(referenceDate, READY_IN_MINUTES) }
    : {};

export const withReadyBy = (
  order: Order,
  readyInMinutes?: number | null,
): Order =>
  order.status === "confirmed" || order.status === "preparing"
    ? {
        ...order,
        readyBy: addMinutes(
          order.updatedAt,
          readyInMinutes || READY_IN_MINUTES,
        ),
      }
    : order;

export const isCanceledOrder = (dto: OrderResponseDTO): boolean =>
  dto.status.toUpperCase() === BackendOrderStatus.CANCELED;

export const toOrder = (dto: OrderResponseDTO): Order => {
  const status = toFrontendOrderStatus(dto.status);
  const referenceDate = dto.updatedAt || dto.createdAt;

  return {
    id: String(dto.id),
    customerName: dto.customerName?.trim() || `${dto.userId}`,
    items: toOrderItems(dto.items),
    totalInCents: toCents(dto.totalAmount),
    shippingInCents: toCents(dto.shippingAmount),
    status,
    createdAt: dto.createdAt,
    acceptanceDeadline: dto.acceptanceDeadline ?? undefined,
    updatedAt: referenceDate,
    paymentMethod: toFrontendPaymentMethod(dto.payment?.method),
    paymentResult: toFrontendPaymentResult(dto.payment?.result),
    deliveryAddress: toDeliveryAddress(dto.deliveryAddress),
    deliveryArea: toDeliveryArea(dto.deliveryAddress),
    ...getStatusTrackingFields(status, referenceDate),
  };
};

export const toActiveOrders = (dtos: OrderResponseDTO[]): Order[] =>
  dtos.filter((dto) => !isCanceledOrder(dto)).map(toOrder);
