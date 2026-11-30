import { useEffect, useState } from "react";
import { api, loadNetwork } from "./api";
import { AppContext } from "./context";
import { RoutingLabel, type LabelData } from "./components";
import { Dashboard } from "./pages/Dashboard";
import { Inventory } from "./pages/Inventory";
import { Requests } from "./pages/Requests";
import { History, Orders, Transfers } from "./pages/Movements";
import type { NetworkState } from "./types";

type Page =
  "overview" | "inventory" | "requests" | "transfers" | "orders" | "history";
const pages: { id: Page; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "inventory", label: "My inventory" },
  { id: "requests", label: "Requests" },
  { id: "transfers", label: "Transfers" },
  { id: "orders", label: "Supplier orders" },
  { id: "history", label: "History" },
];

export default function App() {
  const [data, setData] = useState<NetworkState | null>(null);
  const [organizationId, setOrganizationId] = useState(1);
  const [page, setPage] = useState<Page>("overview");
  const [message, setMessage] = useState<{
    text: string;
    error: boolean;
  } | null>(null);
  const [label, setLabel] = useState<LabelData | null>(null);

  async function refresh() {
    setData(await loadNetwork());
  }
  useEffect(() => {
    refresh().catch((error) => notify(String(error), true));
  }, []);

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

  if (!data) return <div className="loading">Loading the supply network…</div>;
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
  const metrics = supplier
    ? [
        [
          "Open supplier orders",
          data.orders.filter(
            (item) =>
              item.supplier_id === organizationId && item.status === "placed",
          ).length,
        ],
        [
          "Dispatched",
          data.orders.filter(
            (item) =>
              item.supplier_id === organizationId &&
              item.status === "dispatched",
          ).length,
        ],
        [
          "Delivered",
          data.orders.filter(
            (item) =>
              item.supplier_id === organizationId && item.status === "received",
          ).length,
        ],
        [
          "Network facilities",
          data.organizations.filter((item) => item.role === "facility").length,
        ],
      ]
    : [
        [
          "Open needs",
          data.requests.filter(
            (item) =>
              item.organization_id === organizationId && item.status === "open",
          ).length,
        ],
        [
          "Available stock lines",
          myStock.filter((item) => item.quantity > item.reserved).length,
        ],
        [
          "Requests you can answer",
          data.requests.filter(
            (request) =>
              request.organization_id !== organizationId &&
              request.status === "open" &&
              request.available_need > 0 &&
              myStock.some(
                (stock) =>
                  stock.product_id === request.product_id &&
                  stock.quantity > stock.reserved,
              ),
          ).length,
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
        ],
      ];

  return (
    <AppContext.Provider value={{ data, organizationId, refresh, run, notify }}>
      <div className="shell">
        <header className="top">
          <div className="brand">
            <div className="mark">+</div>Supply Bridge
          </div>
          <div className="topright">
            <span className="tag">DEMO NETWORK</span>
            <select
              aria-label="Acting as organization"
              value={organizationId}
              onChange={(event) =>
                setOrganizationId(Number(event.target.value))
              }
            >
              {data.organizations.map((item) => (
                <option value={item.id} key={item.id}>
                  {item.name}
                  {item.role === "supplier" ? " · supplier" : ""}
                </option>
              ))}
            </select>
          </div>
        </header>
        <section className="hero">
          <div>
            <div className="eyebrow">Connected care supply</div>
            <h1>
              Put available stock
              <br />
              <i>where it is needed.</i>
            </h1>
            <p>
              See demand across your network, move usable excess before it
              expires, and source the rest from an approved supplier.
            </p>
          </div>
          <button
            className="button"
            onClick={() => setPage(supplier ? "orders" : "requests")}
          >
            {supplier ? "View orders" : "View open requests"} →
          </button>
        </section>
        <section className="metrics">
          {metrics.map(([title, value]) => (
            <div className="metric" key={title}>
              <span>{title}</span>
              <b>{value}</b>
            </div>
          ))}
        </section>
        <div className="main">
          <nav className="side" aria-label="Main navigation">
            {visiblePages.map((item) => (
              <button
                key={item.id}
                className={`nav ${activePage === item.id ? "active" : ""}`}
                onClick={() => setPage(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>
          <main className="content">
            {activePage === "overview" && <Dashboard />}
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
