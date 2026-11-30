"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, loadNetwork } from "./api";
import { AppContext } from "./context";
import { RoutingLabel, type LabelData } from "./components";
import { Dashboard } from "./features/Dashboard";
import { Inventory } from "./features/Inventory";
import { Requests } from "./features/Requests";
import { History, Orders, Transfers } from "./features/Movements";
import { BrandLogo } from "./components/BrandLogo";
import { SupplyFinder } from "./features/SupplyFinder";
import type { Need, NetworkState } from "./types";

interface Account {
  name: string;
  organization_id: number;
  organization_name: string;
  organization_type: "facility" | "supplier";
}

type Page =
  "overview" | "finder" | "inventory" | "requests" | "transfers" | "orders" | "history";
type Metric = [title: string, value: number, destination?: Page];
const pages: { id: Page; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "finder", label: "Supply Finder" },
  { id: "inventory", label: "My inventory" },
  { id: "requests", label: "Requests" },
  { id: "transfers", label: "Transfers" },
  { id: "orders", label: "Supplier orders" },
  { id: "history", label: "History" },
];

export default function App() {
  const router = useRouter();
  const [data, setData] = useState<NetworkState | null>(null);
  const [account, setAccount] = useState<Account | null>(null);
  const [page, setPage] = useState<Page>("overview");
  const [message, setMessage] = useState<{
    text: string;
    error: boolean;
  } | null>(null);
  const [label, setLabel] = useState<LabelData | null>(null);
  const [fulfilmentRequest, setFulfilmentRequest] = useState<Need | null>(null);
  const [requestsView, setRequestsView] = useState<"create" | "network">("create");

  async function refresh() {
    setData(await loadNetwork());
  }
  useEffect(() => {
    api<Account>("/auth/me")
      .then(async (identity) => {
        setAccount(identity);
        await refresh();
      })
      .catch(() => router.replace("/sign-in"));
  }, []);

  async function signOut() {
    await api("/auth/logout", "POST");
    router.replace("/sign-in");
    router.refresh();
  }

  function notify(text: string, error = false) {
    setMessage({ text, error });
    window.setTimeout(() => setMessage(null), 4000);
  }

  async function run(path: string, body: object) {
    try {
      await api(path, "POST", body);
      await refresh();
      notify("Record updated");
      return true;
    } catch (error) {
      notify(error instanceof Error ? error.message : "Request failed", true);
      return false;
    }
  }

  function print(value: LabelData) {
    setLabel(value);
    window.setTimeout(() => window.print(), 50);
  }

  if (!data || !account) return <div className="loading">Loading your workspace…</div>;
  const organizationId = account.organization_id;
  const organization =
    data.organizations.find((item) => item.id === organizationId) ||
    data.organizations[0];
  const supplier = organization.role === "supplier";
  const visiblePages = pages.filter(
    (item) => !supplier || ["overview", "orders", "history"].includes(item.id),
  );
  const activePage =
    supplier && !visiblePages.some((item) => item.id === page)
      ? "orders"
      : page;
  const myStock = data.inventory.filter(
    (item) => item.organization_id === organizationId,
  );
  const metrics: Metric[] = supplier
    ? [
        [
          "Open supplier orders",
          data.orders.filter(
            (item) =>
              item.supplier_id === organizationId && item.status === "placed",
          ).length,
          "orders",
        ],
        [
          "Dispatched",
          data.orders.filter(
            (item) =>
              item.supplier_id === organizationId &&
              item.status === "dispatched",
          ).length,
          "orders",
        ],
        [
          "Delivered",
          data.orders.filter(
            (item) =>
              item.supplier_id === organizationId && item.status === "received",
          ).length,
          "history",
        ],
        [
          "Network facilities",
          data.organizations.filter((item) => item.role === "facility").length,
          "requests",
        ],
      ]
    : [
        [
          "Open needs",
          data.requests.filter(
            (item) =>
              item.organization_id === organizationId && item.status === "open",
          ).length,
          "requests",
        ],
        [
          "Available stock lines",
          myStock.filter((item) => item.quantity > item.reserved).length,
          "inventory",
        ],
        [
          "Open network needs",
          data.requests.filter(
            (request) =>
              request.organization_id !== organizationId &&
              request.status === "open" &&
              request.available_need > 0,
          ).length,
          "requests",
        ],
        [
          "Completed movements",
          data.transfers.filter(
            (item) =>
              item.status === "received" &&
              (item.sender_id === organizationId ||
                item.requester_id === organizationId),
          ).length +
            data.orders.filter(
              (item) =>
                item.status === "received" &&
                item.requester_id === organizationId,
            ).length,
          "history",
        ],
      ];

  function startRequest() {
    setRequestsView("create");
    setPage("requests");
  }

  function viewNetworkNeeds() {
    setRequestsView("network");
    setPage("requests");
  }

  function navigate(page: Page) {
    if (page === "requests") setRequestsView("create");
    setPage(page);
  }

  return (
    <AppContext.Provider value={{ data, organizationId, refresh, run, notify, navigate, requestsView, startRequest, viewNetworkNeeds, fulfilmentRequest, listStockForRequest: request => { setFulfilmentRequest(request); setPage("inventory"); }, openOfferForRequest: request => { setFulfilmentRequest(request); setRequestsView("network"); setPage("requests"); }, clearFulfilmentRequest: () => setFulfilmentRequest(null) }}>
      <div className="shell">
        <header className="top">
          <BrandLogo />
          <div className="topright">
            <span className="workspace-name"><span className="workspace-avatar">{account.organization_name.slice(0, 1)}</span>{account.organization_name}</span>
            <button className="signout-button" onClick={signOut}>Sign out</button>
          </div>
        </header>
        <section className="hero portal-hero">
          <div>
            <div className="eyebrow">{organization.name} · workspace</div>
            <h1>
              Welcome back,
              <br />
              <i>{account.name.split(" ")[0]}.</i>
            </h1>
            <p>Track what your team has, what the network needs, and where each movement stands.</p>
          </div>
          <button
            className="button"
            onClick={() => supplier ? setPage("orders") : viewNetworkNeeds()}
          >
            {supplier ? "View orders" : "Explore network needs"} →
          </button>
        </section>
        <section className="metrics">
          {metrics.map(([title, value, destination]) => (
            <button
              type="button"
              className={`metric${destination ? " metric-button" : ""}`}
              key={title}
              onClick={() => {
                if (title === "Open network needs") viewNetworkNeeds();
                else if (destination === "requests") startRequest();
                else if (destination) setPage(destination);
              }}
              disabled={!destination}
              aria-label={destination ? `${title}: ${value}. View details.` : undefined}
            >
              <span>{title}</span>
              <b>{value}</b>
            </button>
          ))}
        </section>
        <div className="main">
          <nav className="side" aria-label="Main navigation">
            {visiblePages.map((item) => (
              <button
                key={item.id}
                className={`nav ${activePage === item.id ? "active" : ""}`}
                onClick={() => navigate(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>
          <main className="content">
            {activePage === "overview" && <Dashboard />}
            {activePage === "finder" && <SupplyFinder />}
            {activePage === "inventory" && <Inventory print={print} />}
            {activePage === "requests" && <Requests />}
            {activePage === "transfers" && <Transfers print={print} />}
            {activePage === "orders" && <Orders print={print} />}
            {activePage === "history" && <History />}
          </main>
        </div>
      </div>
      <RoutingLabel label={label} />
      {message && (
        <div className={`toast ${message.error ? "error" : ""}`} role="status">
          {message.text}
        </div>
      )}
    </AppContext.Provider>
  );
}
