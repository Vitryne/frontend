import PanelLayout from "@/components/features/panel/components/panel-layout";
import AddressModal from "@/components/features/panel/store-profile/components/address-modal";
import ContactCard from "@/components/features/panel/store-profile/components/contact-card";
import CoverLogoCard from "@/components/features/panel/store-profile/components/cover-logo-card";
import ImageUploadModal, {
  ImageType,
} from "@/components/features/panel/store-profile/components/img-upload-modal";
import PublicIdentityCard from "@/components/features/panel/store-profile/components/public-identity-card";
import SocialCard from "@/components/features/panel/store-profile/components/social-card";
import StorePreviewCard from "@/components/features/panel/store-profile/components/store-preview-card";
import {
  StoreAddress,
  StoreProfile,
} from "@/components/features/panel/store-profile/types";
import { useMyStore } from "@/components/hooks/use-my-store";
import { toStoreProfile } from "@/lib/store-profile-mapper";
import ProductService from "@/service/product-service";
import StoreService from "@/service/store-service";
import axios from "axios";
import { useEffect, useState } from "react";

const StoreProfilePage: React.FC = () => {
  const { store, updateStore } = useMyStore();
  const [profile, setProfile] = useState<StoreProfile>(() =>
    toStoreProfile(store),
  );
  const [imageModal, setImageModal] = useState<ImageType | null>(null);
  const [isAddressOpen, setIsAddressOpen] = useState(false);

  useEffect(() => {
    if (store) setProfile(toStoreProfile(store));
  }, [store]);

  const handleChange = (data: Partial<StoreProfile>) => {
    setProfile((current) => ({ ...current, ...data }));
  };

  const handleImageConfirm = async (file: File) => {
    const isCover = imageModal === "cover";

    try {
      const [url] = await ProductService().uploadImages([file]);
      const updated = await StoreService().updateImages(
        isCover ? { bannerUrl: url } : { photoUrl: url },
      );

      updateStore(updated);
      handleChange(
        isCover
          ? { coverImage: updated.bannerUrl ?? url }
          : { logoImage: updated.photoUrl ?? url },
      );
      setImageModal(null);
    } catch (e) {
      const data = axios.isAxiosError(e) ? e.response?.data : undefined;

      throw new Error(data?.detail ?? data?.message ?? undefined);
    }
  };

  const handleAddressConfirm = (address: StoreAddress) => {
    handleChange({ address });
    setIsAddressOpen(false);
  };

  return (
    <PanelLayout
      title="Perfil da loja"
      subtitle="Como sua loja aparece para os clientes na vitrine"
    >
      <div className="grid grid-cols-[1fr_360px] items-start gap-5">
        <div className="flex flex-col gap-4">
          <CoverLogoCard
            profile={profile}
            onChangeCover={() => setImageModal("cover")}
            onChangeLogo={() => setImageModal("logo")}
          />
          <PublicIdentityCard profile={profile} onChange={handleChange} />
          <ContactCard
            profile={profile}
            onChange={handleChange}
            onEditAddress={() => setIsAddressOpen(true)}
          />
          <SocialCard profile={profile} onChange={handleChange} />
        </div>

        <StorePreviewCard profile={profile} />
      </div>

      <ImageUploadModal
        type={imageModal}
        currentImage={
          imageModal === "logo" ? profile.logoImage : profile.coverImage
        }
        onClose={() => setImageModal(null)}
        onConfirm={handleImageConfirm}
      />

      {isAddressOpen && (
        <AddressModal
          address={profile.address}
          onClose={() => setIsAddressOpen(false)}
          onConfirm={handleAddressConfirm}
        />
      )}
    </PanelLayout>
  );
};

export default StoreProfilePage;
