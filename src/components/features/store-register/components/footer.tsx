import ButtonPrimary from "@/components/ui/button-primary";
import ButtonSecondary from "@/components/ui/button-secondary";
import { LuArrowLeft, LuArrowRight, LuCheck } from "react-icons/lu";
import { useState } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import RegisterService from "@/service/register-service";
import LoginService from "@/service/login-service";
import ProductService from "@/service/product-service";
import StoreService from "@/service/store-service";
import { STORE_NAME_KEY } from "@/components/hooks/use-store-name";
import { clearToken, saveSession } from "@/lib/auth-storage";
import { toRegisterDTO } from "@/lib/register-mapper";
import type { RegisterFormData } from "@/interfaces/register-form";

interface Props {
  isLastStep: boolean;
  data: RegisterFormData;
  validate: () => boolean;
  onNext: () => void;
  onBack: () => void;
  onRegistered: () => void;
  onCnpjTaken: () => void;
}

const StepFooter: React.FC<Props> = ({
  isLastStep,
  data,
  validate,
  onNext,
  onBack,
  onRegistered,
  onCnpjTaken,
}) => {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const registerService = RegisterService();
  const loginService = LoginService();

  const uploadImage = async (file: File | null) => {
    if (!file) return undefined;

    const [url] = await ProductService().uploadImages([file]);
    return url;
  };

  const saveImages = async () => {
    if (!data.logoFile && !data.bannerFile) return;

    const [photoUrl, bannerUrl] = await Promise.all([
      uploadImage(data.logoFile),
      uploadImage(data.bannerFile),
    ]);

    await StoreService().updateImages({ photoUrl, bannerUrl });
  };

  const signIn = async () => {
    try {
      const { accessToken, refreshToken } = await loginService.login({
        email: data.email.trim(),
        password: data.password,
      });

      saveSession({ accessToken, refreshToken }, true);
      localStorage.setItem(STORE_NAME_KEY, data.name.trim());
    } catch {
      clearToken();
      localStorage.removeItem(STORE_NAME_KEY);
      router.replace("/login");
      return;
    }

    await saveImages().catch(() => {});
    onRegistered();
  };

  const registerStore = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError("");

    try {
      await registerService.registerStore(toRegisterDTO(data));
    } catch (e) {
      setSubmitting(false);

      if (
        axios.isAxiosError(e) &&
        e.response?.status === 409 &&
        e.response.data?.message === "CNPJ já cadastrado"
      ) {
        onCnpjTaken();
        return;
      }

      const message = axios.isAxiosError(e)
        ? e.response?.data?.message
        : undefined;
      setError(
        message ?? "Não foi possível cadastrar a loja. Tente novamente.",
      );
      return;
    }

    await signIn();
    setSubmitting(false);
  };

  const handleContinue = () => {
    if (!validate()) return;
    if (isLastStep) registerStore();
    else onNext();
  };

  return (
    <>
      {error && (
        <p className="mt-6 text-[13px] font-semibold text-danger">{error}</p>
      )}
      <footer className="mt-10 flex justify-between border-t border-border pt-8">
        <ButtonSecondary
          title="Voltar"
          btnIcon={<LuArrowLeft />}
          onClick={onBack}
        />

        <ButtonPrimary
          title={isLastStep ? "Cadastrar loja" : "Continuar"}
          btnIcon={isLastStep ? <LuCheck /> : <LuArrowRight />}
          onClick={handleContinue}
        />
      </footer>
    </>
  );
};

export default StepFooter;
