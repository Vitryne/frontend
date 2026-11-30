import KpiCard from "@/components/features/panel/components/kpi-card";
import PanelLayout from "@/components/features/panel/components/panel-layout";
import BankAccountCard from "@/components/features/panel/finance/components/bank-account-card";
import DailyReceiptsChart from "@/components/features/panel/finance/components/daily-receipts-chart";
import FinanceError from "@/components/features/panel/finance/components/finance-error";
import PayoutsTable from "@/components/features/panel/finance/components/payouts-table";
import ButtonPrimary from "@/components/ui/button-primary";
import ButtonSecondary from "@/components/ui/button-secondary";
import type { OrderResponseDTO } from "@/interfaces/orders-interface";
import {
  buildDailyReceipts,
  buildFinanceSummary,
  buildPayouts,
} from "@/lib/finance-metrics";
import {
  formatChange,
  formatDayMonth,
  formatMoney,
  formatMoneyRounded,
} from "@/lib/format";
import { BANK_ACCOUNT_MOCK } from "@/mocks/finance-mock";
import OrdersService from "@/service/orders-service";
import { useEffect, useState } from "react";
import {
  LuDownload,
  LuListFilter,
  LuReceipt,
  LuTag,
  LuTrendingUp,
  LuWallet,
} from "react-icons/lu";

const Finance: React.FC = () => {
  const [orders, setOrders] = useState<OrderResponseDTO[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "error" | "ready">(
    "loading",
  );

  useEffect(() => {
    if (loadState !== "loading") return;

    OrdersService()
      .listStoreOrders()
      .then((data) => {
        setOrders(data);
        setLoadState("ready");
      })
      .catch(() => setLoadState("error"));
  }, [loadState]);

  const isLoading = loadState === "loading";
  const summary = buildFinanceSummary(orders);
  const payouts = buildPayouts(orders);
  const scheduledPayouts = payouts.filter(
    (payout) => payout.status === "scheduled",
  );
  const nextPayout = scheduledPayouts[scheduledPayouts.length - 1];
  const bankLabel = `conta ${BANK_ACCOUNT_MOCK.bank} final ${BANK_ACCOUNT_MOCK.accountLastDigits}`;

  const display = (value: string) => (isLoading ? "—" : value);

  const trend = (value: number | null, label: string) =>
    isLoading || value === null ? undefined : { label, positive: value >= 0 };

  return (
    <PanelLayout
      title="Financeiro"
      subtitle="Repasses, comissões e fluxo de caixa"
    >
      {loadState === "error" ? (
        <FinanceError onRetry={() => setLoadState("loading")} />
      ) : (
        <div className="flex flex-col gap-3">
          <div className="mb-2 flex justify-end gap-3">
            <ButtonSecondary
              title="Período"
              btnIcon={<LuListFilter size={16} />}
              iconPosition="left"
            />
            <ButtonPrimary
              title="Exportar relatório"
              btnIcon={<LuDownload size={16} />}
              iconPosition="left"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <KpiCard
              label="Recebido este mês"
              value={display(
                `R$ ${formatMoney(summary.receivedThisMonthInCents)}`,
              )}
              icon={<LuTrendingUp size={16} />}
              trend={trend(
                summary.receivedChangePercent,
                `${formatChange(summary.receivedChangePercent ?? 0)}%`,
              )}
            />
            <KpiCard
              label="Comissões Vitryne"
              value={display(`R$ ${formatMoney(summary.commissionsInCents)}`)}
              icon={<LuReceipt size={16} />}
              description={`${summary.averageCommissionPercent}% sobre produtos`}
            />
            <KpiCard
              label="Ticket médio"
              value={display(`R$ ${formatMoney(summary.averageTicketInCents)}`)}
              icon={<LuTag size={16} />}
              trend={trend(
                summary.averageTicketChangeInCents,
                formatMoneyRounded(
                  summary.averageTicketChangeInCents ?? 0,
                  true,
                ),
              )}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="flex flex-col gap-3">
              <KpiCard
                label="A receber"
                value={display(
                  `R$ ${formatMoney(summary.pendingPayoutsInCents)}`,
                )}
                icon={<LuWallet size={16} />}
                description={
                  nextPayout
                    ? `Próximo repasse: ${formatDayMonth(nextPayout.date)} - ${bankLabel}`
                    : `Nenhum repasse agendado - ${bankLabel}`
                }
              />

              <BankAccountCard account={BANK_ACCOUNT_MOCK} />
            </div>

            <div className="col-span-2">
              <DailyReceiptsChart receipts={buildDailyReceipts(orders)} />
            </div>
          </div>

          <PayoutsTable payouts={payouts} />
        </div>
      )}
    </PanelLayout>
  );
};

export default Finance;
