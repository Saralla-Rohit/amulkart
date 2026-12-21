import type { ReactNode } from "react";
import { NavLink,useLocation } from "react-router-dom";
import {
  Milk,
  LayoutDashboard,
  ShoppingBasket,
  ClipboardList,
  History,
  Users,
  Package,
  LogOut,
  Search,
  Bell,
  ChevronDown,
} from "lucide-react";
import type { Session } from "../App";
export function Shell({
  session,
  onLogout,
  children,
}: {
  session: Session;
  onLogout: () => void;
  children: ReactNode;
}) {
  const admin = session.role === "ADMIN";
  const location = useLocation();
  const links = admin
    ? ([
        ["/", "Overview", LayoutDashboard],
        ["/orders", "Daily orders", ClipboardList],
        ["/products", "Products", Package],
        ["/users", "Customers", Users],
      ] as const)
    : ([
        ["/", "Overview", LayoutDashboard],
        ["/products", "Browse products", ShoppingBasket],
        ["/order", "Today's order", ClipboardList],
        ["/history", "Order history", History],
      ] as const);
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Milk size={23} />
          </div>
          <div>
            <b>
              amul<span>kart</span>
            </b>
            <small>DAILY DAIRY, SIMPLIFIED</small>
          </div>
        </div>
        <div className="side-caption">WORKSPACE</div>
        <nav>
          {links.map(([to, label, Icon]) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={18} />
              <span>{label}</span>
              {label === "Today's order" && <span className="nav-dot" />}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">✦</div>
            <b>Need a hand?</b>
            <p>We're here to help with your daily dairy orders.</p>
            <a href="mailto:support@amulkart.local">Contact support ↗</a>
          </div>
          <button className="profile" onClick={onLogout}>
            <div className="avatar">{session.fullName?.slice(0, 1) || "A"}</div>
            <div className="profile-info">
              <b>{session.fullName}</b>
              <small>{admin ? "Distributor admin" : "Customer account"}</small>
            </div>
            <LogOut size={17} />
          </button>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            AmulKart <span>/</span>{" "}
            <b>
              {links.find((x) => x[0] === location.pathname)?.[1] ||
                "Workspace"}
            </b>
          </div>
          <div className="top-actions">
            <div className="search-mini">
              <Search size={16} />
              <span>Search anything</span>
              <kbd>⌘ K</kbd>
            </div>
            <button className="icon-button">
              <Bell size={18} />
              <i />
            </button>
            <div className="top-user">
              <div className="avatar small">
                {session.fullName?.slice(0, 1) || "A"}
              </div>
              <ChevronDown size={15} />
            </div>
          </div>
        </header>
        <div className="page-content">{children}</div>
        <footer className="footer">
          <span>© {new Date().getFullYear()} AmulKart</span>
          <span>Fresh routines. Better mornings.</span>
        </footer>
      </main>
    </div>
  );
}
