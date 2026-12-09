import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  ShoppingBasket,
  TrendingUp,
  Sparkles,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { api, messageOf } from "../api/client";
import type { Product, DailyOrder } from "../types";
import { PageTitle, money, ProductCard, dateTime } from "../components/ui";
import type { Session } from "../App";
export function UserDashboard({ session }: { session: Session }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [order, setOrder] = useState<DailyOrder | null>(null);
  const [error, setError] = useState("");
  const nav = useNavigate();
  const load = async () => {
    try {
      const [p, o] = await Promise.all([
        api.get("/user/products"),
        api.get("/user/orders/today"),
      ]);
      setProducts(p.data);
      setOrder(o.data.exists === false ? null : o.data);
    } catch (e) {
      setError(messageOf(e));
    }
  };
  useEffect(() => {
    load();
  }, []);
  const add = async (p: Product) => {
    try {
      await api.post("/user/orders/today/items", {
        productId: p.id,
        quantity: 1,
      });
      nav("/order");
    } catch (e) {
      setError(messageOf(e));
    }
  };
  const limited = products.filter((p) => p.type === "LIMITED");
  const regular = products.filter((p) => p.type === "REGULAR");
  const featured = products.filter((p) => p.featured);
  return (
    <>
      <PageTitle
        eyebrow="YOUR DAILY DASHBOARD"
        title={`Good morning, ${session.fullName.split(" ")[0]}.`}
        subtitle="A fresh start begins with the little things."
        action={
          <div className="date-chip">
            <CalendarDays size={16} />
            {new Date().toLocaleDateString("en-IN", {
              weekday: "long",
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </div>
        }
      />
      {error && <div className="alert error">{error}</div>}
      <section className="welcome-banner">
        <div>
          <span className="banner-kicker">
            <Sparkles size={14} /> YOUR DAILY ROUTINE
          </span>
          <h2>
            Fresh essentials.
            <br />
            <em>One less thing to think about.</em>
          </h2>
          <p>
            Your order is ready when you are. Review it, make a change, and get
            on with your day.
          </p>
          <Link to="/order" className="btn btn-light">
            Review today's order <ArrowRight size={16} />
          </Link>
        </div>
        <div className="banner-art">
          <div className="sun-disc" />
          <div className="milk-illustration">🥛</div>
          <div className="leaf leaf-one">✳</div>
          <div className="leaf leaf-two">✳</div>
        </div>
      </section>
      <div className="section-heading">
        <div>
          <div className="eyebrow">YOUR ORDER AT A GLANCE</div>
          <h2>Today's essentials</h2>
        </div>
        <Link to="/order" className="text-link">
          View full order <ArrowRight size={15} />
        </Link>
      </div>
      <div className="stats-grid user-stats">
        <div className="stat-card">
          <div className="stat-icon peach">
            <ShoppingBasket size={19} />
          </div>
          <span>Today's total</span>
          <strong>{money(order?.total || 0)}</strong>
          <small>{order?.items?.length || 0} products in your order</small>
        </div>
        <div className="stat-card">
          <div className="stat-icon mint">
            <CalendarDays size={19} />
          </div>
          <span>Order date</span>
          <strong className="stat-date">
            {new Date().toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
            })}
          </strong>
          <small>
            {order
              ? order.orderType.replace("_", " ")
              : "No order generated yet"}
          </small>
        </div>
        <div className="stat-card">
          <div className="stat-icon lavender">
            <Clock3 size={19} />
          </div>
          <span>Last updated</span>
          <strong className="stat-date">
            {order ? dateTime(order.updatedAt) : "—"}
          </strong>
          <small>
            {order
              ? "Your order is up to date"
              : "Your daily order will appear here"}
          </small>
        </div>
        <div className="stat-card">
          <div className="stat-icon gold">
            <TrendingUp size={19} />
          </div>
          <span>Ordering window</span>
          <strong className="stat-date">
            {order?.regularEditingOpen
              ? "Open until 4 PM"
              : "Limited items open"}
          </strong>
          <small>GOLD items remain editable</small>
        </div>
      </div>
      <section className="catalog-section">
        <div className="section-heading">
          <div>
            <div className="eyebrow">JUST ADDED TO THE FEED</div>
            <h2>Featured for you</h2>
          </div>
          <Link to="/products" className="text-link">
            See catalogue <ArrowRight size={15} />
          </Link>
        </div>
        <div className="product-grid">
          {featured.slice(0, 3).map((p) => (
            <ProductCard key={p.id} product={p} onAdd={add} />
          ))}
        </div>
      </section>
      <section className="catalog-section">
        <div className="section-heading">
          <div>
            <div className="eyebrow">HANDPICKED FOR YOU</div>
            <h2>
              Limited edition <span className="gold-text">✦</span>
            </h2>
            <p className="section-sub">
              A little something special, while stocks last.
            </p>
          </div>
          <Link to="/products" className="text-link">
            Explore all <ArrowRight size={15} />
          </Link>
        </div>
        <div className="product-grid">
          {limited.slice(0, 3).map((p) => (
            <ProductCard key={p.id} product={p} onAdd={add} />
          ))}
        </div>
        <div className="contact-strip">
          <span className="contact-star">✦</span>
          <div>
            <b>Need more limited items?</b>
            <p>
              Please contact the distributor for availability and special
              requests.
            </p>
          </div>
        </div>
      </section>
      
    </>
  );
}
