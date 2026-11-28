import { useMyStore } from "@/components/hooks/use-my-store";

export { STORE_NAME_KEY } from "@/components/hooks/use-my-store";

export const useStoreName = () => useMyStore().storeName;
