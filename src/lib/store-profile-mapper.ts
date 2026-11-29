import type { StoreProfile } from "@/components/features/panel/store-profile/types";
import type { StoreProfileResponseDTO } from "@/interfaces/store-interface";
import { DEFAULT_BANNER_URL, DEFAULT_LOGO_URL } from "@/lib/register-mapper";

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
  coverImage: DEFAULT_BANNER_URL,
  logoImage: store?.photoUrl || DEFAULT_LOGO_URL,
  rating: null,
  reviewsCount: null,
  distanceKm: null,
  deliveryTime: store?.preparationTimeMinutes
    ? `${store.preparationTimeMinutes} min`
    : "",
});
