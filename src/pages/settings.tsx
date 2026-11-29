import ComingSoon from "@/components/features/panel/components/coming-soon";
import PainelLayout from "@/components/features/panel/components/panel-layout";
import { LuSettings } from "react-icons/lu";

const Configuracao: React.FC = ({}) => {
  return (
    <PainelLayout
      title="Configurações"
      subtitle="Defina suas notificações, pagamentos e segurança"
    >
      <ComingSoon
        icon={<LuSettings size={28} />}
        title="Configurações da loja"
        description="Em breve você vai gerenciar aqui os dados bancários, as notificações, a segurança da conta e a privacidade da sua loja."
      />
    </PainelLayout>
  );
};

export default Configuracao;
