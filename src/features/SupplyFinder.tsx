import { useState } from "react";
import { currency, Empty, Heading, Status } from "../components";
import { useApp } from "../context";
import { findExpiryRescue, findSources } from "../lib/supply-finder";

export function SupplyFinder() {
  const { data, organizationId, navigate, run } = useApp();
  const [selectedRequestId, setSelectedRequestId] = useState<number | null>(null);
  const organization = data.organizations.find(item => item.id === organizationId);
  const ownRequests = data.requests.filter(item => item.organization_id === organizationId && item.status === "open" && item.available_need > 0);
  const selectedRequest = ownRequests.find(item => item.id === selectedRequestId) || ownRequests[0];
  const matches = organization && selectedRequest ? findSources(selectedRequest, organization, data.inventory) : [];
  const rescue = findExpiryRescue(organizationId, data.inventory, data.requests);
  const suppliers = data.organizations.filter(item => item.role === "supplier" && item.verified);
  const requestedInventory = new Set(data.referrals.filter(item => item.requester_id === organizationId).map(item => item.inventory_id));

  async function askSource(inventoryId: number) {
    if (!selectedRequest) return;
    await run("/referrals", { request_id: selectedRequest.id, inventory_id: inventoryId, actor_id: organizationId });
  }

  return <>
    <Heading title="Supply Finder" description="See the best eligible sources for an open need, with clear reasons for each recommendation." />
    <div className="notice finder-notice">Pilot map: addresses are converted into simulated nearby locations. Rankings use available stock, shelf life, distance, verified status and price — not live transport data.</div>
    {!ownRequests.length ? <section className="panel finder-empty"><h3>Start with a need</h3><p>Create a request in plain English and Supply Finder will rank available holders and supplier fallback.</p><button className="button dark" onClick={() => navigate("requests")}>Create a request →</button></section> : <>
      <section className="panel finder-controls"><div><span className="section-label">OPEN NEED</span><h3>{selectedRequest?.product_name}</h3><p>{selectedRequest?.available_need} {selectedRequest?.unit} needed by {selectedRequest?.needed_by}</p></div><label>Choose a request<select value={selectedRequest?.id || ""} onChange={event => setSelectedRequestId(Number(event.target.value))}>{ownRequests.map(request => <option key={request.id} value={request.id}>{request.product_name} · {request.available_need} {request.unit}</option>)}</select></label></section>
      <section className="finder-section"><div className="panel-title"><div><span className="section-label">RANKED SOURCES</span><h3>Best available options</h3></div><span className="count-chip">{matches.length}</span></div>{matches.length ? <div className="finder-list">{matches.slice(0, 4).map((match, index) => <article className="finder-card" key={match.stock.id}><div className="finder-rank">{index + 1}</div><div className="finder-main"><div className="record-head"><div><h3>{match.stock.organization_name}</h3><div className="muted">{match.stock.organization_address || match.stock.organization_location} · Batch {match.stock.batch}</div></div><Status value={match.fulfilment === "full" ? "fulfilled" : "partial"} /></div><div className="details">{match.reasons.map(reason => <span key={reason}>{reason}</span>)}</div><p className="finder-explainer">Recommended because it has {match.stock.quantity - match.stock.reserved} available {match.stock.unit}, {match.distanceKm === null ? "an unverified pilot location" : `is ${match.distanceKm} km away in the pilot`} and matches the required product.</p></div><div className="finder-action"><strong>{match.score}<small>/100 fit</small></strong><button className="button secondary small" onClick={() => askSource(match.stock.id)} disabled={requestedInventory.has(match.stock.id)}>{requestedInventory.has(match.stock.id) ? "Request sent" : "Ask holder to respond"}</button></div></article>)}</div> : <Empty>No listed holder can safely fulfill this request yet.</Empty>}</section>
      <section className="panel supplier-fallback"><div><span className="section-label">SUPPLIER FALLBACK</span><h3>If transfers cannot fulfill the need</h3><p>{suppliers.length ? `${suppliers[0].name} is a verified demo supplier. Place a tracked supplier order from the Requests screen.` : "No verified supplier is available in this pilot."}</p></div><button className="button" onClick={() => navigate("requests")}>Review supplier option →</button></section>
    </>}
    <section className="finder-section rescue-section"><div className="panel-title"><div><span className="section-label">EXPIRY RESCUE</span><h3>Stock that can be redirected before it is wasted</h3></div><span className="count-chip">{rescue.length}</span></div>{rescue.length ? <div className="finder-list">{rescue.map(item => <article className="rescue-card" key={item.stock.id}><div><h3>{item.stock.product_name}</h3><p>{item.stock.quantity - item.stock.reserved} {item.stock.unit} from batch {item.stock.batch} expires in <strong>{item.daysToExpiry} days</strong>.</p><small>{item.requests.length} open network need{item.requests.length === 1 ? "" : "s"} could use this stock.</small></div><div><strong>{currency(item.valueAtRisk)}</strong><small>value at risk</small></div></article>)}</div> : <Empty>No listed stock currently has an eligible nearby demand before expiry.</Empty>}</section>
  </>;
}
