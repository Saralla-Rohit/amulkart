import type { ReactNode } from "react";
import { X, Minus, Plus, ArrowUpRight, Package } from "lucide-react";
import type { Product, OrderLine } from "../types";
export const money = (v: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(v || 0);
export const dateTime = (v?: string) =>
  v
    ? new Date(v).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "—";
export function PageTitle({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
export function ProductCard({
  product,
  onAdd,
}: {
  product: Product;
  onAdd: (p: Product) => void;
}) {
  const limited = product.type === "LIMITED";
  return (
    <article className={`product-card ${limited ? "limited-card" : ""}`}>
      <div className="product-image-wrap">
        {product.imageUrl ? (
          <img
            src={
              product.imageUrl?.startsWith("/")
                ? (import.meta.env.VITE_API_ORIGIN || "http://localhost:8080") +
                  product.imageUrl
                : product.imageUrl
            }
            alt={product.name}
          />
        ) : (
          <div className="product-placeholder">
            <Package size={34} />
            <span>FRESH DAILY</span>
          </div>
        )}
        {limited && <span className="gold-pill">✦ GOLD EDITION</span>}
        {limited && product.outOfStock && (
          <span className="stock-pill">OUT OF STOCK</span>
        )}
      </div>
      <div className="product-details">
        <div className="product-category">
          {limited ? "LIMITED COLLECTION" : "DAILY ESSENTIAL"}
        </div>
        <h3>{product.name}</h3>
        <p>
          {product.description ||
            "Fresh quality, selected for your everyday routine."}
        </p>
        <div className="product-buy">
          <div>
            <b>{money(product.price)}</b>
            <small> / {product.unit}</small>
          </div>
          <button
            className={`btn ${limited ? "btn-gold" : "btn-dark"}`}
            disabled={!!product.outOfStock}
            onClick={() => onAdd(product)}
          >
            {product.outOfStock ? (
              "Unavailable"
            ) : (
              <>
                Add to order <ArrowUpRight size={15} />
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
export function QuantityControl({
  value,
  onChange,
  disabled = false,
}: {
  value: number;
  onChange: (n: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className={`quantity-control ${disabled ? "disabled" : ""}`}>
      <button
        disabled={disabled || value <= 0}
        onClick={() => onChange(Math.max(0, value - 1))}
      >
        <Minus size={14} />
      </button>
      <b>{value}</b>
      <button disabled={disabled} onClick={() => onChange(value + 1)}>
        <Plus size={14} />
      </button>
    </div>
  );
}
export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="icon-button" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
export function ProductThumb({ name }: { name: string }) {
  return (
    <div className="product-thumb">
      <Package size={17} />
    </div>
  );
}
