import { formatPrice, formatTimeAgo } from "@/lib/format";
import { Order } from "@/components/features/panel/orders/types";
import { LuArrowRight, LuCheck, LuClock3 } from "react-icons/lu";
import ButtonSecondary from "@/components/ui/button-secondary";
import ButtonPrimary from "@/components/ui/button-primary";
import ConfirmDeadline from "@/components/features/panel/orders/components/confirm-deadline";
import {
  getCourier,
  getInfoLabel,
  getItemLabel,
} from "@/components/features/panel/orders/labels";
interface Props {
  order: Order;
  isDragging?: boolean;
  onOpen: () => void;
  onAdvance: () => void;
  onRefuse: () => void;
}

const stopClick = (event: React.MouseEvent) => event.stopPropagation();

const OrderCard: React.FC<Props> = ({
  order,
  isDragging,
  onOpen,
  onAdvance,
  onRefuse,
}) => {
  const isNew = order.status === "new";
  const isCompleted = order.status === "completed";
  const infoLabel = getInfoLabel(order);
  const courier = order.courierName && getCourier(order.courierName);
  const price = formatPrice(order.totalInCents);
  const visibleItems = order.items.slice(0, 3);
  const hiddenCount = order.items.length - visibleItems.length;

  const cardStyle = isNew
    ? "border-[1.5px] border-[#bb8bdf]"
    : isCompleted
      ? "border border-border opacity-75"
      : "border border-border";

  const shadowStyle = isDragging
    ? "shadow-lg"
    : isNew
      ? "shadow-[0_0_0_4px_rgba(149,48,217,0.08)]"
      : "shadow-sm";

  return (
    <div
      onClick={onOpen}
      className={`cursor-pointer rounded-xl bg-surface p-3 ${cardStyle} ${shadowStyle}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-semibold text-text-primary">
          #{order.id}
        </span>
        <span className="text-[11px] text-text-tertiary">
          {formatTimeAgo(order.createdAt)}
        </span>
      </div>

      <p className="mt-1 text-[13px] font-medium text-text-primary">
        {order.customerName}
      </p>
      <ul className="mt-0.5 flex flex-col gap-0.5 text-[12px] text-text-tertiary">
        {visibleItems.map((item, index) => (
          <li key={`${item.name}-${item.size}-${index}`} className="truncate">
            {getItemLabel(item)}
          </li>
        ))}
        {hiddenCount > 0 && (
          <li className="font-semibold text-text-secondary">
            {`+${hiddenCount} ${hiddenCount === 1 ? "item" : "itens"}`}
          </li>
        )}
      </ul>

      {isNew && <ConfirmDeadline order={order} className="mt-2.5" />}

      {infoLabel && (
        <p className="mt-2.5 flex items-center gap-1.5 text-[11px] text-text-secondary">
          <LuClock3 size={12} className="shrink-0" />
          {infoLabel}
        </p>
      )}

      {order.status === "ready" && order.pickupCode && (
        <div className="mt-2.5 inline-flex flex-col rounded-lg bg-primary-soft px-3 py-2">
          <span className="text-[9px] font-semibold tracking-wider text-primary uppercase">
            Código de coleta
          </span>
          <span className="font-display text-[20px] leading-tight font-bold tracking-[0.3em] text-primary-strong">
            {order.pickupCode}
          </span>
        </div>
      )}

      {order.status === "delivering" && courier && (
        <div className="mt-2 flex items-center gap-2 text-[11px] text-text-secondary">
          <span className="flex size-6 items-center justify-center rounded-full bg-primary-soft-2 text-[10px] font-semibold text-primary-strong">
            {courier.initials}
          </span>
          {courier.shortName} - entregador
        </div>
      )}

      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-[13px] font-bold text-text-primary">
          R$ {price.reais}
          <span className="text-[10px]">,{price.cents}</span>
        </span>

        {isNew && (
          <div onClick={stopClick} className="flex gap-1.5">
            <ButtonSecondary
              title="Recusar"
              onClick={onRefuse}
              className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-danger-soft bg-surface px-3 text-[12px] font-semibold text-danger transition-colors hover:bg-danger-soft"
            />
            <ButtonPrimary
              title="Aceitar"
              onClick={onAdvance}
              className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg bg-primary px-3.5 text-[12px] font-semibold text-white transition-colors hover:bg-primary-hover"
            />
          </div>
        )}

        {isCompleted && <LuCheck size={14} className="text-success" />}

        {!isNew && !isCompleted && (
          <div onClick={stopClick}>
            <ButtonSecondary
              title="Avançar"
              btnIcon={<LuArrowRight size={14} />}
              iconPosition="right"
              onClick={onAdvance}
              className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-primary/30 bg-surface px-3 text-[12px] font-semibold text-primary transition-colors hover:bg-primary/5"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderCard;
