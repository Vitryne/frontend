import Link from "next/link";
import { LuArrowLeft } from "react-icons/lu";

interface Props {
  icon: React.ReactNode;
  title: string;
  description?: string;
}

const ComingSoon: React.FC<Props> = ({ icon, title, description }) => {
  return (
    <div className="flex flex-col items-center rounded-[14px] border border-border bg-surface p-19 text-center">
      <span className="flex size-14 items-center justify-center rounded-[22px] bg-primary-soft text-primary">
        {icon}
      </span>

      <span className="mt-5 rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-semibold tracking-wider text-primary uppercase">
        Em breve
      </span>

      <h2 className="mt-3 font-display text-[22px] font-bold text-text-primary">
        {title}
      </h2>

      <p className="mt-2 max-w-md text-[.85rem] leading-relaxed text-text-secondary">
        {description}
      </p>

      <Link
        href="/dashboard"
        className="mt-6 inline-flex items-center justify-center gap-2 rounded-[10px] border border-primary/30 bg-surface px-5 py-2.5 text-[14px] font-semibold text-primary transition-colors hover:bg-primary/5"
      >
        <LuArrowLeft size={16} />
        Voltar para o Dashboard
      </Link>
    </div>
  );
};

export default ComingSoon;
