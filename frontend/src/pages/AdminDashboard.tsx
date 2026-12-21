import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ClipboardList,
  IndianRupee,
  Package,
  RefreshCw,
  TrendingUp,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { api, messageOf } from "../api/client";
import { money, PageTitle } from "../components/ui";
import type { AppUser, DailyOrder } from "../types";

type Analytics = {
  date: string;
  totalOrders: number;
  estimatedRevenue: number;
  productDemand: Record<string, number>;
  productRevenue: Record<string, number>;
};

export function AdminDashboard() {
  const [data, setData] = useState<Analytics | null>(null);
  const [orders, setOrders] = useState<DailyOrder[]>([]);
  const [customers, setCustomers] = useState<AppUser[]>([]);
  const [error, setError] = useState("");

  const load = async () => {
    setError("");
    try {
      const [analyticsRes, ordersRes, usersRes] = await Promise.all([
        api.get<Analytics>("/admin/analytics/daily"),
        api.get<DailyOrder[]>("/admin/orders/today"),
        api.get<AppUser[]>("/admin/users"),
      ]);
      setData(analyticsRes.data);
      setOrders(ordersRes.data);
      setCustomers(usersRes.data);
    } catch (e) {
      setError(messageOf(e));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const demand = Object.entries(data?.productDemand || {}).sort(
    (a, b) => Number(b[1]) - Number(a[1]),
  );
  const maxDemand = Math.max(1, ...demand.map(([, qty]) => Number(qty)));

  return (
    <>
      <PageTitle
        eyebrow="DISTRIBUTOR WORKSPACE"
        title="Good morning."
        subtitle="Here's how today's dairy orders are shaping up."
        action={
          <button className="btn btn-outline" onClick={load}>
            <RefreshCw size={15} /> Refresh data
          </button>
        }
      />

      {error && <div className="alert error">{error}</div>}

      <div className="admin-date-line">
        TODAY ·{" "}
        {data?.date
          ? new Date(data.date + "T00:00:00").toLocaleDateString("en-IN", {
              weekday: "long",
              day: "2-digit",
              month: "long",
              year: "numeric",
            })
          : "Loading…"}
      </div>

      <div className="stats-grid admin-stats">
        <div className="stat-card">
          <div className="stat-icon peach">
            <ClipboardList size={19} />
          </div>
          <span>Total orders today</span>
          <strong>{data?.totalOrders ?? "—"}</strong>
          <small>Daily customer orders</small>
        </div>

        <div className="stat-card">
          <div className="stat-icon mint">
            <IndianRupee size={19} />
          </div>
          <span>Estimated revenue</span>
          <strong>{money(data?.estimatedRevenue || 0)}</strong>
          <small>Based on current orders</small>
        </div>

        <div className="stat-card">
          <div className="stat-icon lavender">
            <Users size={19} />
          </div>
          <span>Registered customers</span>
          <strong>{customers.length}</strong>
          <small>Customer accounts</small>
        </div>
      </div>

      <div className="admin-grid">
        <section className="data-panel demand-panel">
          <div className="panel-head">
            <div>
              <div className="eyebrow">TODAY'S REQUIREMENT</div>
              <h2>Product-wise demand</h2>
              <p>Quantity required across all customer orders.</p>
            </div>
            <div className="panel-icon">
              <TrendingUp size={19} />
            </div>
          </div>

          {demand.length === 0 ? (
            <div className="empty-state compact">
              No product demand recorded yet.
            </div>
          ) : (
            <div className="demand-list">
              {demand.map(([name, qty]) => (
                <div className="demand-item" key={name}>
                  <div className="demand-label">
                    <b>{name}</b>
                    <strong>{qty}</strong>
                  </div>
                  <div className="demand-track">
                    <div style={{ width: `${(Number(qty) / maxDemand) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="data-panel quick-panel">
          <div className="eyebrow">QUICK ACCESS</div>
          <h2>Manage your store</h2>
          <p>Keep the catalogue and customer orders in sync.</p>

          <Link to="/products" className="quick-link">
            <span className="quick-icon gold">
              <Package size={17} />
            </span>
            <span>
              <b>Product catalogue</b>
              <small>Add products and manage stock</small>
            </span>
            <ArrowUpRight size={17} />
          </Link>

          <Link to="/users" className="quick-link">
            <span className="quick-icon mint">
              <Users size={17} />
            </span>
            <span>
              <b>Customer accounts</b>
              <small>Review approvals and access</small>
            </span>
            <ArrowUpRight size={17} />
          </Link>

          <Link to="/orders" className="quick-link">
            <span className="quick-icon peach">
              <ClipboardList size={17} />
            </span>
            <span>
              <b>All daily orders</b>
              <small>Review customer order details</small>
            </span>
            <ArrowUpRight size={17} />
          </Link>
        </section>
      </div>

      <section className="data-panel recent-orders">
        <div className="panel-head">
          <div>
            <div className="eyebrow">LIVE ORDER BOOK</div>
            <h2>Today's customer orders</h2>
          </div>
          <Link to="/orders" className="text-link">
            View all <ArrowRight size={15} />
          </Link>
        </div>

        <div className="data-table">
          <div className="data-table-head">
            <span>CUSTOMER</span>
            <span>ORDER TYPE</span>
            <span>ITEMS</span>
            <span>LAST UPDATED</span>
            <span>TOTAL</span>
          </div>

          {orders.slice(0, 6).map((order) => (
            <div className="data-table-row" key={order.id}>
              <div>
                <b>{order.customerName}</b>
                <small>@{order.username}</small>
              </div>
              <span className="table-tag">
                {order.orderType.replace("_", " ")}
              </span>
              <span>{order.items.length} products</span>
              <span>
                {new Date(order.updatedAt).toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
              <b>{money(order.total)}</b>
            </div>
          ))}

          {orders.length === 0 && (
            <div className="empty-state compact">
              No orders have been generated today.
            </div>
          )}
        </div>
      </section>
    </>
  );
}