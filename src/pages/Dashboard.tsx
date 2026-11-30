import { useApp } from "../context";
import { Empty, Heading, RequestCard, displayDate } from "../components";

export function Dashboard() {
  const { data, organizationId } = useApp();
  const organization = data.organizations.find(
    (item) => item.id === organizationId,
  );
  const myStock = data.inventory.filter(
    (item) => item.organization_id === organizationId,
  );
  const needs = data.requests.filter(
    (request) =>
      request.organization_id !== organizationId &&
      request.status === "open" &&
      request.available_need > 0 &&
      myStock.some(
        (stock) =>
          stock.product_id === request.product_id &&
          stock.quantity > stock.reserved,
      ),
  );
  return (
    <>
      <Heading
        title="Network overview"
        description={`Working as ${organization?.name || ""}`}
      />
      <div className="notice">
        {data.data_label} Organization selection represents a demo login.
        Verification badges are seeded examples.
      </div>
      <div className="grid">
        <section className="panel">
          <h3>Needs you can answer</h3>
          {needs.length ? (
            needs
              .slice(0, 4)
              .map((request) => (
                <RequestCard key={request.id} request={request} />
              ))
          ) : (
            <Empty>List stock to see matching requests.</Empty>
          )}
        </section>
        <section className="panel">
          <h3>Recent activity</h3>
          {data.events.length ? (
            data.events.slice(0, 6).map((event) => (
              <div className="activity" key={event.id}>
                <strong>{event.detail}</strong>
                <div className="muted">{displayDate(event.created_at)}</div>
              </div>
            ))
          ) : (
            <Empty>No activity yet.</Empty>
          )}
        </section>
      </div>
    </>
  );
}
