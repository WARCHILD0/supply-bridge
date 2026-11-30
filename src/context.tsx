import { createContext, useContext } from "react";
import type { Need, NetworkState } from "./types";

export interface AppServices {
  data: NetworkState;
  organizationId: number;
  refresh: () => Promise<void>;
  run: (path: string, body: object) => Promise<boolean>;
  notify: (message: string, error?: boolean) => void;
  navigate: (page: "overview" | "finder" | "requests" | "inventory" | "transfers" | "orders" | "history") => void;
  requestsView: "create" | "network";
  startRequest: () => void;
  viewNetworkNeeds: () => void;
  fulfilmentRequest: Need | null;
  listStockForRequest: (request: Need) => void;
  openOfferForRequest: (request: Need) => void;
  clearFulfilmentRequest: () => void;
}

export const AppContext = createContext<AppServices | null>(null);

export function useApp(): AppServices {
  const value = useContext(AppContext);
  if (!value) throw new Error("App context is unavailable");
  return value;
}
