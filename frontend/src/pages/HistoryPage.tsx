import { useEffect, useState } from "react";
import { CalendarDays, ChevronRight, History, RefreshCw } from "lucide-react";
import { api, messageOf } from "../api/client";
import type { DailyOrder } from "../types";
import { dateTime, money, PageTitle } from "../components/ui";
export function HistoryPage() {
  const [orders, setOrders] = useState<DailyOrder[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    api
      .get("/user/orders/history")
      .then((r) => setOrders(r.data))
      .catch((e) => setError(messageOf(e)));
  }, []);
  return (
    <>
      <PageTitle
        eyebrow="YOUR ORDER JOURNEY"
        title="Order history"
        subtitle="A look back at your daily essentials and previous totals."
      />
      <div className="history-card">
        <div className="history-head">
          <div>
            <h2>Previous orders</h2>
            <p>{orders.length} recorded daily orders</p>
          </div>
          <div className="history-icon">
            <History size={20} />
          </div>
        </div>
        {error && <div className="alert error">{error}</div>}
        {orders.length === 0 ? (
          <div className="empty-state">No previous orders yet.</div>
        ) : (
          orders.map((o) => (
            <div
                className="history-row"
                key={o.id}
            >
              <div className="history-date-icon">
                <CalendarDays size={18} />
              </div>
              <div className="history-info">
                <b>
                  {new Date(o.date + "T00:00:00").toLocaleDateString("en-IN", {
                    weekday: "long",
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </b>
                <small>
                  {o.items.length} products · {o.orderType.replace("_", " ")} ·
                  Updated {dateTime(o.updatedAt)}
                </small>
                
              </div>
              <div className="history-amount">
                <b>{money(o.total)}</b>
                <small>Estimated total</small>
              </div>
              <ChevronRight size={17} />
            </div>
          ))
        )}
      </div>
    </>
  );
}
