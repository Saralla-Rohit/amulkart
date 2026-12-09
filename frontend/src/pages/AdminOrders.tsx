import { useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Download,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { api, messageOf } from "../api/client";
import { money, PageTitle, dateTime } from "../components/ui";
export function AdminOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [query, setQuery] = useState("");
  const [range, setRange] = useState("TODAY");
  const [expanded, setExpanded] = useState<number | null>(null);
  const [error, setError] = useState("");
  const load = async () => {
    try {
      const r = await api.get(
        range === "TODAY" ? "/admin/orders/today" : "/admin/orders",
      );
      setOrders(r.data);
    } catch (e) {
      setError(messageOf(e));
    }
  };
  useEffect(() => {
    load();
  }, [range]);
  const visible = orders.filter((o) =>
    `${o.customerName} ${o.username}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  return (
    <>
      <PageTitle
        eyebrow="DISTRIBUTOR ORDER BOOK"
        title="Daily orders"
        subtitle="Every customer's daily requirement, in one place."
        action={
          <button className="btn btn-outline" onClick={load}>
            <RefreshCw size={15} /> Refresh
          </button>
        }
      />
      {error && <div className="alert error">{error}</div>}
      <div className="table-toolbar">
        <div className="catalog-tabs">
          <button
            className={range === "TODAY" ? "selected" : ""}
            onClick={() => setRange("TODAY")}
          >
            Today's orders
          </button>
          <button
            className={range === "ALL" ? "selected" : ""}
            onClick={() => setRange("ALL")}
          >
            Order history
          </button>
        </div>
        <div className="catalog-search">
          <Search size={16} />
          <input
            placeholder="Filter by customer…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>
      <div className="orders-admin-list">
        {visible.map((o) => (
          <article className="admin-order-card" key={o.id}>
            <div className="admin-order-main">
              <div className="customer-monogram">
                {o.customerName?.[0] || "C"}
              </div>
              <div className="admin-order-customer">
                <b>{o.customerName}</b>
                <small>
                  @{o.username} · Order #{o.id}
                </small>
                <div className="admin-order-tags">
                  <span>{o.orderType.replace("_", " ")}</span>
                  <span>{o.items.length} products</span>
                </div>
              </div>
              <div className="admin-order-total">
                <small>TOTAL ESTIMATE</small>
                <b>{money(o.total)}</b>
              </div>
              <div className="admin-order-time">
                <small>LAST MODIFIED</small>
                <b>{dateTime(o.updatedAt)}</b>
              </div>
              <button
                className="icon-button"
                onClick={() => setExpanded(expanded === o.id ? null : o.id)}
              >
                {expanded === o.id ? (
                  <ChevronUp size={18} />
                ) : (
                  <ChevronDown size={18} />
                )}
              </button>
            </div>
            {expanded === o.id && (
              <div className="expanded-order">
                <div className="expanded-meta">
                  <span>Created: {dateTime(o.createdAt)}</span>
                  <span>Order date: {o.date}</span>
                </div>
                <div className="expanded-lines">
                  {o.items.map((i: any) => (
                    <div key={i.productId}>
                      <span>
                        {i.productName}{" "}
                        <small>
                          × {i.quantity} {i.unit}
                        </small>
                      </span>
                      <b>{money(i.subtotal)}</b>
                    </div>
                  ))}
                  {o.items.length === 0 && <p>No products in this order.</p>}
                </div>
              </div>
            )}
          </article>
        ))}
        {visible.length === 0 && (
          <div className="empty-state">No orders found for this view.</div>
        )}
      </div>
    </>
  );
}
