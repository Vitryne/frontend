import ComingSoon from "@/components/features/panel/components/coming-soon";
import PanelLayout from "@/components/features/panel/components/panel-layout";
import { LuTruck } from "react-icons/lu";

const Deliveries: React.FC = () => {
  return (
    <PanelLayout title="Entregas" subtitle="Raio, taxa e tempo de entrega">
      <ComingSoon
        icon={<LuTruck size={28} />}
        title="Gestão de entregas"
        description="Em breve você vai definir aqui o raio de entrega, a taxa e o tempo de preparo da sua loja, e acompanhar os entregadores."
      />
    </PanelLayout>
  );
};

export default Deliveries;
