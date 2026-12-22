import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  Plus,
  Search,
  Edit2,
  Power,
  Package,
  UploadCloud,
  X,
} from "lucide-react";
import { api, messageOf } from "../api/client";
import type { Product } from "../types";
import { money, PageTitle, Modal } from "../components/ui";
const blank = {
  name: "",
  description: "",
  imageUrl: "",
  price: "",
  unit: "litre",
  type: "REGULAR",
  availableQuantity: 0,
  featured: false,
  active: true,
  feedVisible: true,
};
export function AdminProducts() {
  const [items, setItems] = useState<Product[]>([]);
  const [form, setForm] = useState<any>(blank);
  const [editing, setEditing] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const load = () =>
    api
      .get("/admin/products")
      .then((r) => setItems(r.data))
      .catch((e) => setError(messageOf(e)));
  useEffect(() => {
    load();
  }, []);
  const start = (p?: Product) => {
    setEditing(p?.id || null);
    setForm(p ? { ...p, price: String(p.price) } : blank);
    setOpen(true);
  };
  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const payload = {
      ...form,
      price: Number(form.price),
      availableQuantity: Number(form.availableQuantity),
    };
    try {
      if (editing) await api.put(`/admin/products/${editing}`, payload);
      else await api.post("/admin/products", payload);
      setOpen(false);
      await load();
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  };
  const toggle = async (p: Product) => {
    try {
      await api.put(`/admin/products/${p.id}`, {
        ...p,
        active: !p.active,
        price: p.price,
      });
      await load();
    } catch (e) {
      setError(messageOf(e));
    }
  };
  const visible = items.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <>
      <PageTitle
        eyebrow="CATALOGUE MANAGEMENT"
        title="Your products"
        subtitle="Keep your daily lineup fresh, accurate, and ready for customers."
        action={
          <button className="btn btn-primary" onClick={() => start()}>
            <Plus size={16} /> Add product
          </button>
        }
      />
      {error && <div className="alert error">{error}</div>}
      <div className="table-toolbar">
        <div className="catalog-search">
          <Search size={16} />
          <input
            placeholder="Search products…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <span>{items.length} PRODUCTS IN CATALOGUE</span>
      </div>
      <div className="data-panel">
        <div className="data-table product-admin-table">
          <div className="data-table-head">
            <span>PRODUCT</span>
            <span>TYPE</span>
            <span>PRICE / UNIT</span>
            <span>AVAILABLE QTY</span>
            <span>VISIBILITY</span>
            <span>ACTIONS</span>
          </div>
          {visible.map((p) => (
            <div className="data-table-row" key={p.id}>
              <div className="admin-product-name">
                <div className="product-thumb">
                  {p.type === "LIMITED" ? "✦" : <Package size={16} />}
                </div>
                <div>
                  <b>{p.name}</b>
                  <small>{p.description || "—"}</small>
                </div>
              </div>
              <span
                className={p.type === "LIMITED" ? "gold-type" : "table-tag"}
              >
                {p.type}
              </span>
              <b>
                {money(p.price)} <small>/ {p.unit}</small>
              </b>
              <span>{p.availableQuantity}</span>
              <span
                className={
                  p.feedVisible && p.active ? "status-active" : "status-muted"
                }
              >
                {p.active
                  ? p.feedVisible
                    ? "Published"
                    : "Hidden"
                  : "Inactive"}
              </span>
              <div className="row-actions">
                <button
                  className="icon-button"
                  title="Edit"
                  onClick={() => start(p)}
                >
                  <Edit2 size={16} />
                </button>
                <button
                  className="icon-button"
                  title="Activate / deactivate"
                  onClick={() => toggle(p)}
                >
                  <Power size={16} />
                </button>
              </div>
            </div>
          ))}
          {visible.length === 0 && (
            <div className="empty-state">No products found.</div>
          )}
        </div>
      </div>
      {open && (
        <Modal
          title={editing ? "Edit product" : "Add a product"}
          onClose={() => setOpen(false)}
        >
          <form className="product-form" onSubmit={save}>
            <div className="form-grid">
              <label>
                Product name
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>
              <label>
                Product type
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                >
                  <option value="REGULAR">REGULAR</option>
                  <option value="LIMITED">LIMITED · GOLD</option>
                </select>
              </label>
              <label>
                Price (₹)
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
              </label>
              <label>
                Unit
                <input
                  required
                  placeholder="litre, kg, packet…"
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                />
              </label>
              <label>
                Available quantity
                <input
                  type="number"
                  min="0"
                  required
                  value={form.availableQuantity}
                  onChange={(e) =>
                    setForm({ ...form, availableQuantity: e.target.value })
                  }
                />
              </label>
              <label>
                Image URL
                <input
                  value={form.imageUrl || ""}
                  onChange={(e) =>
                    setForm({ ...form, imageUrl: e.target.value })
                  }
                  placeholder="https://…"
                />
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const fd = new FormData();
                    fd.append("file", file);
                    try {
                      const { data } = await api.post(
                        "/admin/products/images",
                        fd,
                        { headers: { "Content-Type": "multipart/form-data" } },
                      );
                      setForm((f: any) => ({ ...f, imageUrl: data.imageUrl }));
                    } catch (err) {
                      setError(messageOf(err));
                    }
                  }}
                />
              </label>
            </div>
            <label>
              Description
              <textarea
                rows={3}
                value={form.description || ""}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </label>
            <div className="form-checks">
              <label>
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) =>
                    setForm({ ...form, featured: e.target.checked })
                  }
                />{" "}
                Featured product
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={form.feedVisible}
                  onChange={(e) =>
                    setForm({ ...form, feedVisible: e.target.checked })
                  }
                />{" "}
                Show in customer feed
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) =>
                    setForm({ ...form, active: e.target.checked })
                  }
                />{" "}
                Active
              </label>
            </div>
            <div className="form-note">
              Product type is set manually. Changing quantity will never change
              REGULAR / LIMITED classification.
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </button>
              <button className="btn btn-primary" disabled={busy}>
                {busy ? "Saving…" : "Save product"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
