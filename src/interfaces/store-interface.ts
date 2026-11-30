export interface StoreAddressDTO {
  zipCode: string;
  street: string;
  number: string;
  neighborhood: string;
  complement?: string | null;
  city: string;
  state: string;
}

export interface StoreProfileResponseDTO {
  id: number;
  name: string;
  email: string;
  photoUrl?: string | null;
  bannerUrl?: string | null;
  address?: StoreAddressDTO | null;
  mainCategory?: string | null;
  deliveryRadiusKm?: number | null;
  preparationTimeMinutes?: number | null;
}

export interface UpdateStoreImagesRequestDTO {
  photoUrl?: string;
  bannerUrl?: string;
}
