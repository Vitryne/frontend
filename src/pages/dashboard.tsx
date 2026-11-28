import KpiCard from "@/components/features/panel/components/kpi-card";
import PanelLayout from "@/components/features/panel/components/panel-layout";
import CriticalStock from "@/components/features/panel/dashboard/components/critical-stock";
import DashboardError from "@/components/features/panel/dashboard/components/dashboard-erros";
import HourlyOrdersChart from "@/components/features/panel/dashboard/components/hourly-orders-chart";
import SalesChart from "@/components/features/panel/dashboard/components/sales-chart";
import TopProducts from "@/components/features/panel/dashboard/components/top-products";
import PendingOrdersBanner from "@/components/features/panel/orders/components/pending-orders-banner";
import type { Product } from "@/components/features/panel/products/types";
import { useMyStore } from "@/components/hooks/use-my-store";
import type { OrderResponseDTO } from "@/interfaces/orders-interface";
import {
  buildCriticalStock,
  buildHourlyOrders,
  buildKpis,
  buildSalesSeries,
  buildTopProducts,
} from "@/lib/dashjboard-metrics";
import {
  formatChange,
  formatMoney,
  formatMoneyRounded,
  formatToday,
} from "@/lib/format";
import { toActiveOrders } from "@/lib/orders-mapper";
import { toProduct } from "@/lib/product-mapper";
import OrdersService from "@/service/orders-service";
import ProductService from "@/service/product-service";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  LuChartColumn,
  LuCheck,
  LuHeart,
  LuReceipt,
  LuStar,
  LuTag,
  LuUser,
  LuWallet,
} from "react-icons/lu";

const Dashboard: React.FC = () => {
  const { store, storeName } = useMyStore();
  const [today, setToday] = useState("");
  const [orders, setOrders] = useState<OrderResponseDTO[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "error" | "ready">(
    "loading",
  );

  useEffect(() => {
    setToday(formatToday());
  }, []);

  useEffect(() => {
    if (loadState !== "loading") return;

    Promise.all([
      OrdersService().listStoreOrders(),
      ProductService().listManagedProducts(),
    ])
      .then(([orderData, productData]) => {
        setOrders(orderData);
        setProducts(productData.map(toProduct));
        setLoadState("ready");
      })
      .catch(() => setLoadState("error"));
  }, [loadState]);

  const isLoading = loadState === "loading";
  const kpis = buildKpis(orders);
  const newOrders = toActiveOrders(orders).filter(
    (order) => order.status === "new",
  );
  const city = store?.address?.city;

  const display = (value: string) => (isLoading ? "—" : value);

  const trend = (value: number | null, label: string) =>
    isLoading || value === null ? undefined : { label, positive: value >= 0 };

  return (
    <PanelLayout
      title="Dashboard"
      subtitle={`Resumo da ${storeName || "sua loja"}${today ? ` - ${today}` : ""}${city ? ` - ${city}` : ""}`}
    >
      {loadState === "error" ? (
        <DashboardError onRetry={() => setLoadState("loading")} />
      ) : (
        <>
          <div className="flex flex-col gap-3">
            <PendingOrdersBanner
              orders={newOrders}
              action={
                <Link
                  href="/orders"
                  className="inline-flex h-8 items-center justify-center rounded-lg bg-primary px-3.5 text-[12px] font-semibold text-white transition-colors hover:bg-primary-hover"
                >
                  Abrir o Kanban
                </Link>
              }
            />

            <div className="grid grid-cols-4 gap-3">
              <KpiCard
                label="Vendas hoje"
                value={display(formatMoneyRounded(kpis.salesTodayInCents))}
                icon={<LuChartColumn size={16} />}
                trend={trend(
                  kpis.salesTodayChangePercent,
                  `${formatChange(kpis.salesTodayChangePercent ?? 0)}%`,
                )}
              />
              <KpiCard
                label="Pedidos hoje"
                value={display(String(kpis.ordersToday))}
                icon={<LuReceipt size={16} />}
                trend={trend(
                  kpis.ordersTodayChange,
                  formatChange(kpis.ordersTodayChange),
                )}
              />
              <KpiCard
                label="Ticket médio"
                value={display(`R$ ${formatMoney(kpis.averageTicketInCents)}`)}
                icon={<LuTag size={16} />}
                trend={trend(
                  kpis.averageTicketChangeInCents,
                  formatMoneyRounded(
                    kpis.averageTicketChangeInCents ?? 0,
                    true,
                  ),
                )}
              />
              <KpiCard
                label="Taxa de aceitação"
                value={display(
                  kpis.acceptanceRatePercent === null
                    ? "—"
                    : `${kpis.acceptanceRatePercent}%`,
                )}
                icon={<LuCheck size={16} />}
                trend={trend(
                  kpis.acceptanceRateChangePercent,
                  `${formatChange(kpis.acceptanceRateChangePercent ?? 0)}%`,
                )}
              />
            </div>

            <div className="grid grid-cols-4 gap-3">
              <KpiCard
                label="Novos clientes no mês"
                value={display(String(kpis.newCustomersThisMonth))}
                icon={<LuUser size={16} />}
              />
              <KpiCard
                label="LTV médio"
                value={display(formatMoneyRounded(kpis.averageLtvInCents))}
                icon={<LuWallet size={16} />}
              />
              <KpiCard
                label="Recorrência"
                value={display(`${kpis.recurrencePercent}%`)}
                icon={<LuHeart size={16} />}
              />
              <KpiCard
                label="Avaliação da loja"
                value="—"
                icon={<LuStar size={16} />}
                description="Sem avaliações ainda"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <SalesChart sales={buildSalesSeries(orders)} />
              </div>
              <TopProducts products={buildTopProducts(orders, products)} />
            </div>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-3">
            <CriticalStock items={buildCriticalStock(products)} />
            <div className="col-span-2">
              <HourlyOrdersChart hours={buildHourlyOrders(orders)} />
            </div>
          </div>
        </>
      )}
    </PanelLayout>
  );
};

export default Dashboard;
