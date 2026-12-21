import { useEffect, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { api, messageOf } from "../api/client";
import type { Product } from "../types";
import { PageTitle, ProductCard } from "../components/ui";

const FILTER_TABS = [
  { key: "ALL", label: "All products" },
  { key: "REGULAR", label: "Everyday essentials" },
  { key: "LIMITED", label: "✦ GOLD collection" },
] as const;

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filter, setFilter] = useState("ALL");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get<Product[]>("/user/products")
      .then((res) => setProducts(res.data))
      .catch((e) => setError(messageOf(e)));
  }, []);

  const addToOrder = async (product: Product) => {
    setError("");
    try {
      await api.post("/user/orders/today/items", {
        productId: product.id,
        quantity: 1,
      });
      navigate("/order");
    } catch (e) {
      setError(messageOf(e));
    }
  };

  const visibleProducts = products.filter(
    (p) =>
      (filter === "ALL" || p.type === filter) &&
      p.name.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <>
      <PageTitle
        eyebrow="THE AMULKART CATALOGUE"
        title="Good things, every day."
        subtitle="Browse your daily dairy essentials and a few limited-edition favourites."
      />

      <div className="catalog-toolbar">
        <div className="catalog-tabs">
          {FILTER_TABS.map(({ key, label }) => (
            <button
              key={key}
              className={filter === key ? "selected" : ""}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="catalog-search">
          <Search size={16} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find your favourite…"
          />
        </div>
      </div>

      {error && <div className="alert error">{error}</div>}

      <div className="catalog-result-count">
        SHOWING {visibleProducts.length} PRODUCTS
      </div>

      <div className="product-grid">
        {visibleProducts.map((product) => (
          <ProductCard key={product.id} product={product} onAdd={addToOrder} />
        ))}
      </div>

      {visibleProducts.length === 0 && (
        <div className="empty-state">No products match your search.</div>
      )}

      <div className="contact-strip">
        <span className="contact-star">✦</span>
        <div>
          <b>Looking for something special?</b>
          <p>Need more limited items? Please contact the distributor.</p>
        </div>
        <ArrowRight size={18} />
      </div>
    </>
  );
}