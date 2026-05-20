import "@mysten/dapp-kit/dist/index.css";
import "@xyflow/react/dist/style.css";
import "./styles.css";
import "./lib/i18n";
import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { SuiProvider } from "./lib/sui";
import { App } from "./App";

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <SuiProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </SuiProvider>
    </QueryClientProvider>
  </React.StrictMode>
);
