import type { PropsWithChildren } from "react";
import { createNetworkConfig, SuiClientProvider, WalletProvider } from "@mysten/dapp-kit";
import { getFullnodeUrl } from "@mysten/sui/client";

const { networkConfig } = createNetworkConfig({
  testnet: { url: getFullnodeUrl("testnet") },
  devnet: { url: getFullnodeUrl("devnet") }
});

export function SuiProvider({ children }: PropsWithChildren) {
  return (
    <SuiClientProvider networks={networkConfig} defaultNetwork={(import.meta.env.VITE_SUI_NETWORK as "testnet") ?? "testnet"}>
      <WalletProvider autoConnect>{children}</WalletProvider>
    </SuiClientProvider>
  );
}
