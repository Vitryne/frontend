import "@/styles/global.css";
import type { AppProps } from "next/app";
import AuthGuard from "@/components/auth-guard";
import { MyStoreProvider } from "@/components/hooks/use-my-store";
import { OrdersFeedProvider } from "@/components/hooks/use-orders-feed";
import { StoreStatusProvider } from "@/components/hooks/use-store-status";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <StoreStatusProvider>
      <MyStoreProvider>
        <OrdersFeedProvider>
          <AuthGuard>
            <Component {...pageProps} />
          </AuthGuard>
        </OrdersFeedProvider>
      </MyStoreProvider>
    </StoreStatusProvider>
  );
}
