import { useApp } from "../context";
import { Empty, Heading, RequestCard, displayDate } from "../components";
import { findExpiryRescue, findSources } from "../lib/supply-finder";

export function Dashboard() {
  const { data, organizationId, navigate } = useApp();
  const organization = data.organizations.find(item => item.id === organizationId);
  const stock = data.inventory.filter(item => item.organization_id === organizationId);
  const networkNeeds = data.requests.filter(request => request.organization_id !== organizationId && request.status === "open" && request.available_need > 0);
  const supplier = organization?.role === "supplier";
  const openOrders = data.orders.filter(order => order.supplier_id === organizationId && order.status === "placed");
  const ownOpenNeeds = data.requests.filter(request => request.organization_id === organizationId && request.status === "open" && request.available_need > 0);
  const topMatch = organization && ownOpenNeeds[0] ? findSources(ownOpenNeeds[0], organization, data.inventory)[0] : undefined;
  const expiryRescue = findExpiryRescue(organizationId, data.inventory, data.requests);

  if (supplier) return <>
    <Heading title="Supplier desk" description={`${organization.name} · Orders and fulfillment`} />
    <div className="notice">Supplier approval and orders are illustrative in this local demo.</div>
    <div className="dashboard-actions">
      <button className="dashboard-action primary-action" onClick={() => navigate("orders")}><span className="dashboard-action-icon">↗</span><span><strong>Review incoming orders</strong><small>See requests placed with your organization.</small></span><b>→</b></button>
      <button className="dashboard-action" onClick={() => navigate("history")}><span className="dashboard-action-icon">≡</span><span><strong>View movement history</strong><small>Review the status and value of past orders.</small></span><b>→</b></button>
    </div>
    <section className="panel"><div className="panel-title"><div><span className="section-label">FULFILLMENT QUEUE</span><h3>Orders to review</h3></div><span className="count-chip">{openOrders.length}</span></div>{openOrders.length ? openOrders.slice(0, 5).map(order => <div className="record" key={order.id}><strong>{order.product_name}</strong><div className="details"><span>{order.quantity} {order.unit}</span><span>{order.buyer_name}</span></div></div>) : <Empty>No orders are waiting for your team.</Empty>}</section>
  </>;

  return <>
    <Heading title="Your supply desk" description={`${organization?.name || "Your team"} · Network workspace`} />
    <div className="notice">This workspace uses illustrative network records. Supplier and facility approval is simulated for the local demo.</div>
    <div className="dashboard-actions">
      <button className="dashboard-action primary-action" onClick={() => navigate("requests")}><span className="dashboard-action-icon">↗</span><span><strong>Request an item</strong><small>Tell the network what you need and when.</small></span><b>→</b></button>
      <button className="dashboard-action" onClick={() => navigate("inventory")}><span className="dashboard-action-icon">＋</span><span><strong>List available stock</strong><small>Make excess supplies visible to other facilities.</small></span><b>→</b></button>
    </div>
    <section className="panel finder-summary">
      <div>
        <span className="section-label">SUPPLY FINDER</span>
        <h3>{topMatch ? `A source is ready for ${ownOpenNeeds[0].product_name}` : ownOpenNeeds.length ? "Looking for an eligible source" : "Match a need in seconds"}</h3>
        <p>{topMatch ? `${topMatch.stock.organization_name} can cover ${Math.min(topMatch.stock.quantity - topMatch.stock.reserved, ownOpenNeeds[0].available_need)} ${topMatch.stock.unit} for your open need. Review why it was ranked first.` : ownOpenNeeds.length ? "We could not find an eligible listed holder yet. Review supplier fallback and request details." : "Create a request in plain English and see safe, ranked nearby options."}</p>
      </div>
      <div className="finder-summary-meta"><strong>{expiryRescue.length}</strong><small>expiry rescue opportunity{expiryRescue.length === 1 ? "" : "ies"}</small></div>
      <button className="button" onClick={() => navigate("finder")}>{ownOpenNeeds.length ? "Open Supply Finder" : "Find supply"} →</button>
    </section>
    <div className="grid">
      <section className="panel"><div className="panel-title"><div><span className="section-label">SHARED NETWORK</span><h3>Open requests</h3></div><span className="count-chip">{networkNeeds.length}</span></div>
        {networkNeeds.length ? networkNeeds.slice(0, 3).map(request => <RequestCard key={request.id} request={request} />) : <Empty>No open requests from the network right now.</Empty>}
        {networkNeeds.length > 3 && <button className="inline-link" onClick={() => navigate("requests")}>View all requests →</button>}
      </section>
      <section className="panel"><div className="panel-title"><div><span className="section-label">YOUR WORKSPACE</span><h3>{stock.length ? "Recent activity" : "Getting started"}</h3></div></div>
        {stock.length ? (data.events.length ? data.events.slice(0, 5).map(event => <div className="activity" key={event.id}><strong>{event.detail}</strong><div className="muted">{displayDate(event.created_at)}</div></div>) : <Empty>Your first movement will appear here.</Empty>) : <div className="getting-started"><div><span>1</span><p><strong>Add your first stock line</strong><small>Use a product code or choose from the catalog.</small></p></div><div><span>2</span><p><strong>Respond to a request</strong><small>Offer a quantity from a batch you hold.</small></p></div><div><span>3</span><p><strong>Confirm the handoff</strong><small>Record dispatch and receipt to update inventory.</small></p></div></div>}
      </section>
    </div>
  </>;
}
