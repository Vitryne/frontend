import type { StoreProfile } from "@/components/features/panel/store-profile/types";
import type { StoreProfileResponseDTO } from "@/interfaces/store-interface";
import { DEFAULT_LOGO_URL } from "@/lib/register-mapper";

export const DEFAULT_COVER_IMAGE = "/bg_loja.jpg";

export const toStoreProfile = (
  store: StoreProfileResponseDTO | null,
): StoreProfile => ({
  name: store?.name ?? "",
  description: "",
  mainCategory: store?.mainCategory ?? "",
  tags: [],
  phone: "",
  whatsapp: "",
  email: store?.email ?? "",
  address: {
    cep: store?.address?.zipCode ?? "",
    street: store?.address?.street ?? "",
    number: store?.address?.number ?? "",
    neighborhood: store?.address?.neighborhood ?? "",
    city: store?.address?.city ?? "",
    state: store?.address?.state ?? "",
  },
  instagram: "",
  tiktok: "",
  pinterest: "",
  website: "",
  coverImage: DEFAULT_COVER_IMAGE,
  logoImage: store?.photoUrl || DEFAULT_LOGO_URL,
  rating: 4.9,
  reviewsCount: 1254,
  distanceKm: 1.2,
  deliveryTime: store?.preparationTimeMinutes
    ? `${store.preparationTimeMinutes} min`
    : "-",
});
