import {
  useOrdersStream,
  type OrdersStreamEvent,
} from "@/components/hooks/use-orders-stream";
import type { OrderResponseDTO } from "@/interfaces/orders-interface";
import { getToken } from "@/lib/auth-storage";
import { toFrontendOrderStatus } from "@/lib/orders-mapper";
import OrdersService from "@/service/orders-service";
import { useRouter } from "next/router";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

interface OrdersFeedListener {
  onEvent: (event: OrdersStreamEvent) => void;
  onReconnect?: () => void;
}

interface OrdersFeed {
  pendingCount: number;
  subscribe: (listener: OrdersFeedListener) => () => void;
}

const OrdersFeedContext = createContext<OrdersFeed | null>(null);

const isPending = (order: OrderResponseDTO) =>
  toFrontendOrderStatus(order.status) === "new";

const OrdersFeedConnection: React.FC<OrdersFeedListener> = ({
  onEvent,
  onReconnect,
}) => {
  useOrdersStream({ onEvent, onReconnect });

  return null;
};

interface Props {
  children: React.ReactNode;
}

export const OrdersFeedProvider: React.FC<Props> = ({ children }) => {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [pendingIds, setPendingIds] = useState<number[]>([]);
  const listeners = useRef(new Set<OrdersFeedListener>());

  useEffect(() => {
    setToken(getToken());
  }, [router.asPath]);

  const loadPending = useCallback(() => {
    OrdersService()
      .listStoreOrders()
      .then((orders) =>
        setPendingIds(orders.filter(isPending).map((order) => order.id)),
      )
      .catch(() => {});
  }, []);

  useEffect(() => {
    setPendingIds([]);
    if (token) loadPending();
  }, [token, loadPending]);

  const subscribe = useCallback((listener: OrdersFeedListener) => {
    listeners.current.add(listener);

    return () => {
      listeners.current.delete(listener);
    };
  }, []);

  const handleEvent = (event: OrdersStreamEvent) => {
    const { order } = event;

    setPendingIds((current) => {
      const others = current.filter((id) => id !== order.id);
      return isPending(order) ? [...others, order.id] : others;
    });

    listeners.current.forEach((listener) => listener.onEvent(event));
  };

  const handleReconnect = () => {
    loadPending();
    listeners.current.forEach((listener) => listener.onReconnect?.());
  };

  return (
    <OrdersFeedContext.Provider
      value={{ pendingCount: pendingIds.length, subscribe }}
    >
      {token && (
        <OrdersFeedConnection
          key={token}
          onEvent={handleEvent}
          onReconnect={handleReconnect}
        />
      )}
      {children}
    </OrdersFeedContext.Provider>
  );
};

export const useOrdersFeed = () => {
  const context = useContext(OrdersFeedContext);

  if (!context) {
    throw new Error("useOrdersFeed precisa estar dentro do OrdersFeedProvider");
  }

  return context;
};

export const useOrdersFeedEvents = (listener: OrdersFeedListener) => {
  const { subscribe } = useOrdersFeed();
  const listenerRef = useRef(listener);

  useEffect(() => {
    listenerRef.current = listener;
  });

  useEffect(
    () =>
      subscribe({
        onEvent: (event) => listenerRef.current.onEvent(event),
        onReconnect: () => listenerRef.current.onReconnect?.(),
      }),
    [subscribe],
  );
};
