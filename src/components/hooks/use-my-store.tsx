import type { StoreProfileResponseDTO } from "@/interfaces/store-interface";
import { getSessionUser, getToken, type SessionUser } from "@/lib/auth-storage";
import StoreService from "@/service/store-service";
import { useRouter } from "next/router";
import { createContext, useContext, useEffect, useState } from "react";

export const STORE_NAME_KEY = "vitryne:store-name";

interface MyStore {
  store: StoreProfileResponseDTO | null;
  storeName: string;
  user: SessionUser | null;
  updateStore: (store: StoreProfileResponseDTO) => void;
}

const MyStoreContext = createContext<MyStore | null>(null);

interface Props {
  children: React.ReactNode;
}

export const MyStoreProvider: React.FC<Props> = ({ children }) => {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [store, setStore] = useState<StoreProfileResponseDTO | null>(null);
  const [savedName, setSavedName] = useState("");
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    setToken(getToken());
  }, [router.asPath]);

  useEffect(() => {
    setStore(null);
    setUser(token ? getSessionUser() : null);
    setSavedName(
      token ? (localStorage.getItem(STORE_NAME_KEY)?.trim() ?? "") : "",
    );

    if (!token) return;

    let cancelled = false;

    StoreService()
      .getMyStore()
      .then((data) => {
        if (cancelled) return;

        setStore(data);

        const name = data.name?.trim();
        if (name) localStorage.setItem(STORE_NAME_KEY, name);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <MyStoreContext.Provider
      value={{
        store,
        storeName: store?.name?.trim() || savedName,
        user,
        updateStore: setStore,
      }}
    >
      {children}
    </MyStoreContext.Provider>
  );
};

export const useMyStore = () => {
  const context = useContext(MyStoreContext);

  if (!context) {
    throw new Error("useMyStore precisa estar dentro do MyStoreProvider");
  }

  return context;
};
