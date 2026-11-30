import { useEffect, useState } from "react";
import { useApp } from "../context";
import { Empty, Heading, RequestCard, displayDate } from "../components";
import { findExpiryRescue, findSources } from "../lib/supply-finder";

export function Dashboard() {
  const { data, organizationId, navigate, startRequest, viewNetworkNeeds, openOfferForRequest } = useApp();
  const [showOnboarding, setShowOnboarding] = useState(false);
  const organization = data.organizations.find(item => item.id === organizationId);
  const stock = data.inventory.filter(item => item.organization_id === organizationId);
  const networkNeeds = data.requests.filter(request => request.organization_id !== organizationId && request.status === "open" && request.available_need > 0);
  const supplier = organization?.role === "supplier";
  const openOrders = data.orders.filter(order => order.supplier_id === organizationId && order.status === "placed");
  const ownOpenNeeds = data.requests.filter(request => request.organization_id === organizationId && request.status === "open" && request.available_need > 0);
  const topMatch = organization && ownOpenNeeds[0] ? findSources(ownOpenNeeds[0], organization, data.inventory)[0] : undefined;
  const expiryRescue = findExpiryRescue(organizationId, data.inventory, data.requests);
  const isNewWorkspace = !supplier && stock.length === 0 && ownOpenNeeds.length === 0 && !data.transfers.some(item => item.sender_id === organizationId || item.requester_id === organizationId) && !data.orders.some(item => item.requester_id === organizationId);

  useEffect(() => {
    const dismissed = window.sessionStorage.getItem(`supply-bridge:onboarding:${organizationId}`);
    if (isNewWorkspace && !dismissed) setShowOnboarding(true);
  }, [isNewWorkspace, organizationId]);

  function dismissOnboarding() {
    window.sessionStorage.setItem(`supply-bridge:onboarding:${organizationId}`, "dismissed");
    setShowOnboarding(false);
  }

  function startOnboarding(page: "inventory" | "requests" | "finder") {
    dismissOnboarding();
    navigate(page);
  }

  if (supplier) return <>
    <Heading title="Supplier desk" description={`${organization.name} · Orders and fulfillment`} />
    <div className="notice">Review incoming orders, confirm dispatch, and keep fulfillment records current.</div>
    <div className="dashboard-actions">
      <button className="dashboard-action primary-action" onClick={() => navigate("orders")}><span className="dashboard-action-icon">↗</span><span><strong>Review incoming orders</strong><small>See requests placed with your organization.</small></span><b>→</b></button>
      <button className="dashboard-action" onClick={() => navigate("history")}><span className="dashboard-action-icon">≡</span><span><strong>View movement history</strong><small>Review the status and value of past orders.</small></span><b>→</b></button>
    </div>
    <section className="panel"><div className="panel-title"><div><span className="section-label">FULFILLMENT QUEUE</span><h3>Orders to review</h3></div><span className="count-chip">{openOrders.length}</span></div>{openOrders.length ? openOrders.slice(0, 5).map(order => <div className="record" key={order.id}><strong>{order.product_name}</strong><div className="details"><span>{order.quantity} {order.unit}</span><span>{order.buyer_name}</span></div></div>) : <Empty>No orders are waiting for your team.</Empty>}</section>
  </>;

  return <>
    <Heading title="Your supply desk" description={`${organization?.name || "Your team"} · Network workspace`} />
    <div className="notice">Keep stock visible, respond to needs early, and track every handoff from request to receipt.</div>
    <div className="dashboard-actions">
      <button className="dashboard-action primary-action" onClick={startRequest}><span className="dashboard-action-icon">↗</span><span><strong>Request an item</strong><small>Tell the network what you need and when.</small></span><b>→</b></button>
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
        {networkNeeds.length ? networkNeeds.slice(0, 3).map(request => (
          <RequestCard
            key={request.id}
            request={request}
            action={
              <>
                <button className="button secondary small" onClick={viewNetworkNeeds}>View request</button>
                <button className="button dark small" onClick={() => openOfferForRequest(request)}>Fulfil request</button>
              </>
            }
          />
        )) : <Empty>No open requests from the network right now.</Empty>}
        {networkNeeds.length > 3 && <button className="inline-link" onClick={() => navigate("requests")}>View all requests →</button>}
      </section>
      <section className="panel"><div className="panel-title"><div><span className="section-label">YOUR WORKSPACE</span><h3>Recent activity</h3></div></div>
        {data.events.length ? data.events.slice(0, 5).map(event => <div className="activity" key={event.id}><strong>{event.detail}</strong><div className="muted">{displayDate(event.created_at)}</div></div>) : <Empty>Your first movement will appear here.</Empty>}
      </section>
    </div>
    {showOnboarding && <div className="onboarding-backdrop" role="presentation"><section className="onboarding-prompt" role="dialog" aria-modal="true" aria-labelledby="onboarding-title"><button className="onboarding-close" onClick={dismissOnboarding} aria-label="Skip getting started">×</button><span className="section-label">WELCOME TO SUPPLY BRIDGE</span><h2 id="onboarding-title">Need a hand getting started?</h2><p>Choose what you want to do first. You can return to any of these from the navigation whenever you need them.</p><div className="onboarding-options"><button onClick={() => startOnboarding("inventory")}><span>01</span><div><strong>List available stock</strong><small>Share supplies your organization can offer.</small></div><b>→</b></button><button onClick={() => startOnboarding("requests")}><span>02</span><div><strong>Create a request</strong><small>Tell the network what you need and when.</small></div><b>→</b></button><button onClick={() => startOnboarding("finder")}><span>03</span><div><strong>Explore Supply Finder</strong><small>See how matching and supplier fallback work.</small></div><b>→</b></button></div><button className="onboarding-skip" onClick={dismissOnboarding}>Skip for now</button></section></div>}
  </>;
}
