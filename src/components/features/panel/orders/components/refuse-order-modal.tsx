import { Order } from "@/components/features/panel/orders/types";
import ButtonPrimary from "@/components/ui/button-primary";
import ButtonSecondary from "@/components/ui/button-secondary";
import Modal from "@/components/ui/modal";
import type { StoreRejectionReason } from "@/interfaces/orders-interface";
import { useState } from "react";
import { LuX } from "react-icons/lu";

interface Props {
  order: Order | null;
  onCancel: () => void;
  onConfirm: (reason: StoreRejectionReason) => void;
}

const REJECTION_REASONS: { value: StoreRejectionReason; label: string }[] = [
  { value: "ITEM_UNAVAILABLE", label: "Produto esgotado" },
  { value: "STORE_CLOSED", label: "Loja fechada temporariamente" },
  { value: "OUT_OF_DELIVERY_AREA", label: "Endereço fora do raio de entrega" },
  { value: "HIGH_DEMAND", label: "Alta demanda, sem capacidade de atender" },
];

const RefuseOrderModal: React.FC<Props> = ({ order, onCancel, onConfirm }) => {
  const [reason, setReason] = useState<StoreRejectionReason | null>(null);

  const handleCancel = () => {
    setReason(null);
    onCancel();
  };

  const handleConfirm = () => {
    if (!reason) return;

    onConfirm(reason);
    setReason(null);
  };

  return (
    <Modal
      open={order !== null}
      onClose={handleCancel}
      tone="danger"
      title={`Recusar o pedido #${order?.id}?`}
      subtitle={
        order
          ? `${order.customerName} recebe o aviso na hora e o valor é estornado integralmente. Recusas frequentes reduzem sua taxa de aceitação.`
          : ""
      }
      icon={<LuX size={20} />}
      footer={
        <>
          <ButtonSecondary title="Voltar" onClick={handleCancel} />
          <ButtonPrimary
            title="Recusar pedido"
            onClick={handleConfirm}
            disabled={!reason}
            className="inline-flex cursor-pointer items-center justify-center rounded-[10px] bg-danger px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-danger/90 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-danger"
          />
        </>
      }
    >
      <div className="flex flex-col gap-2 pt-4">
        <p className="text-[12px] font-semibold text-text-primary">
          Motivo da recusa *
        </p>

        {REJECTION_REASONS.map((option) => {
          const isSelected = reason === option.value;

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => setReason(option.value)}
              className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-3 text-left text-[13px] transition-colors ${
                isSelected
                  ? "border-[1.5px] border-primary bg-primary-soft font-semibold text-text-primary"
                  : "border border-border bg-surface text-text-secondary hover:border-border-strong"
              }`}
            >
              <span
                className={`size-4.5 shrink-0 rounded-full bg-surface ${
                  isSelected
                    ? "border-5 border-primary"
                    : "border-[1.5px] border-border-strong"
                }`}
              />
              {option.label}
            </button>
          );
        })}
      </div>
    </Modal>
  );
};

export default RefuseOrderModal;
