import ComingSoon from "@/components/features/panel/components/coming-soon";
import PanelLayout from "@/components/features/panel/components/panel-layout";
import { LuTag } from "react-icons/lu";

const Promotions: React.FC = () => {
  return (
    <PanelLayout title="Promoções" subtitle="Promoções e cupons da loja">
      <ComingSoon
        icon={<LuTag size={28} />}
        title="Promoções e cupons"
        description="Em breve você vai criar aqui promoções com preço especial por período e cupons de desconto para os seus clientes."
      />
    </PanelLayout>
  );
};

export default Promotions;
