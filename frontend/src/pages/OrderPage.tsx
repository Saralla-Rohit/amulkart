import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Clock3,
  LockKeyhole,
  ShieldCheck,
  ShoppingBasket,
  Trash2,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";
import { api, messageOf } from "../api/client";
import type { DailyOrder, OrderLine } from "../types";
import {
  dateTime,
  money,
  PageTitle,
  QuantityControl,
  Modal,
  ProductThumb,
} from "../components/ui";
export function OrderPage() {
  const [order, setOrder] = useState<DailyOrder | null>(null);
  const [lines, setLines] = useState<OrderLine[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [mobile, setMobile] = useState("");
  const [confirmBusy, setConfirmBusy] = useState(false);
  const load = async () => {
    setLoading(true);
    setError("");
    try {
      let { data } = await api.get("/user/orders/today");
      if (data.exists === false) {
        data = await api.post("/user/orders");
      }
      setOrder(data);
      setLines(data.items || []);
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);
  const total = useMemo(
    () => lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0),
    [lines],
  );
  const change = (id: number, q: number) =>
    setLines((old) =>
      old
        .map((l) =>
          l.productId === id
            ? { ...l, quantity: q, subtotal: q * l.unitPrice }
            : l,
        )
        .filter((l) => l.quantity > 0),
    );
  const isLocked = (l: OrderLine) =>
    !order?.regularEditingOpen && l.type === "REGULAR";
  const changed =
    !!order &&
    JSON.stringify(lines.map((x) => [x.productId, x.quantity])) !==
      JSON.stringify((order.items || []).map((x) => [x.productId, x.quantity]));
  const save = async () => {
    if (!order) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const { data } = await api.put("/user/orders/today", {
        items: lines.map((l) => ({
          productId: l.productId,
          quantity: l.quantity,
        })),
      });
      setOrder(data);
      setLines(data.items || []);
      setNotice("Your order changes have been saved.");
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setSaving(false);
    }
  };
  
  if (loading)
    return (
      <div className="loading-state">
        <RefreshCw className="spin" /> Loading today's order…
      </div>
    );
  return (
    <>
      <PageTitle
        eyebrow="YOUR DAILY ORDER"
        title="Today's order"
        subtitle="Your regular essentials, ready for a quick review."
        action={
          <Link to="/products" className="btn btn-outline">
            <ArrowLeft size={16} /> Browse products
          </Link>
        }
      />
      {error && <div className="alert error">{error}</div>}
      {notice && <div className="alert success">{notice}</div>}
      {order?.regularEditingOpen === false && (
        <div className="deadline-banner">
          <LockKeyhole size={18} />
          <div>
            <b>Regular ordering is closed for today.</b>
            <p>
              Regular products are locked. You can still add or edit available
              GOLD limited products.
            </p>
          </div>
        </div>
      )}
      <div className="order-layout">
        <section className="order-main">
          <div className="order-panel">
            <div className="panel-head">
              <div>
                <h2>
                  Order items{" "}
                  <span className="count-badge">{lines.length}</span>
                </h2>
                <p>Review quantities and product details below.</p>
              </div>
              <span
                className={`order-type ${order?.orderType === "AUTO_GENERATED" ? "auto" : ""}`}
              >
                {order?.orderType === "AUTO_GENERATED"
                  ? "↻ AUTO REPEATED"
                  : "✦ DAILY ORDER"}
              </span>
            </div>
            {lines.length === 0 ? (
              <div className="empty-state">
                <ShoppingBasket size={30} />
                <h3>Your order is empty</h3>
                <p>Browse the catalogue to add your daily essentials.</p>
                <Link className="btn btn-dark" to="/products">
                  Browse products <ArrowRight size={15} />
                </Link>
              </div>
            ) : (
              <div className="order-table">
                <div className="order-table-head">
                  <span>PRODUCT</span>
                  <span>UNIT PRICE</span>
                  <span>QUANTITY</span>
                  <span>SUBTOTAL</span>
                </div>
                {lines.map((line) => (
                  <div className="order-row" key={line.productId}>
                    <div className="order-product">
                      <ProductThumb name={line.productName} />
                      <div>
                        <b>{line.productName}</b>
                        <small>
                          {line.unit} ·{" "}
                          {line.type === "LIMITED"
                            ? "✦ GOLD LIMITED"
                            : "Regular"}
                        </small>
                      </div>
                    </div>
                    <div className="cell-price">
                      {money(line.unitPrice)}
                      <small> / {line.unit}</small>
                    </div>
                    <div>
                      <QuantityControl
                        value={line.quantity}
                        disabled={isLocked(line)}
                        onChange={(q) => change(line.productId, q)}
                      />
                      {isLocked(line) && (
                        <span className="locked-label">
                          <LockKeyhole size={11} /> Locked
                        </span>
                      )}
                    </div>
                    <div className="cell-subtotal">
                      {money(line.unitPrice * line.quantity)}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="order-footnote">
              <ShieldCheck size={15} /> Your daily order is saved securely.
              Changes are subject to product availability.
            </div>
          </div>
          <div className="order-timestamps">
            <div>
              <Clock3 size={16} />
              <span>Created</span>
              <b>{dateTime(order?.createdAt)}</b>
            </div>
            <div>
              <RefreshCw size={15} />
              <span>Last modified</span>
              <b>{dateTime(order?.updatedAt)}</b>
            </div>
          </div>
        </section>
        <aside className="order-summary">
          <div className="summary-top">
            <span className="eyebrow">ORDER SUMMARY</span>
            <h2>Almost there.</h2>
            <p>A clear view of today's essentials.</p>
          </div>
          <div className="summary-lines">
            <div>
              <span>Items subtotal</span>
              <b>{money(total)}</b>
            </div>
            <div>
              <span>Delivery / fees</span>
              <b className="included">Included</b>
            </div>
          </div>
          <div className="summary-total">
            <span>Total estimated bill</span>
            <strong>{money(total)}</strong>
          </div>
          <button
            className="btn btn-primary save-btn"
            disabled={!changed || saving}
            onClick={save}
          >
            {saving ? "Saving…" : "Save order changes"} <ArrowRight size={16} />
          </button>
          <div className="summary-divider" />
          <div className="zero-card">
            <div className="zero-card-icon">0</div>
            <div>
              <b>Taking a day off?</b>
              <p>
                Set your entire order to zero after confirming your registered
                mobile number.
              </p>
            </div>
            <button
              className="btn btn-danger-outline"
              disabled={
                !order ||
                lines.length === 0 ||
                (!order.regularEditingOpen &&
                  lines.some((l) => l.type === "REGULAR"))
              }
            >
              Set today's order to zero
            </button>
            {!order?.regularEditingOpen &&
              lines.some((l) => l.type === "REGULAR") && (
                <small className="lock-note">
                  Unavailable after 4 PM because regular items are locked.
                </small>
              )}
          </div>
        </aside>
      </div>
      
    </>
  );
}
