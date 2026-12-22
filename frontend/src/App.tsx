import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { api, messageOf } from "./api/client";
import type { Role } from "./types";
import { AuthPage } from "./pages/AuthPage";
import { Shell } from "./components/Shell";
import { UserDashboard } from "./pages/UserDashboard";
import { ProductsPage } from "./pages/ProductsPage";
import { OrderPage } from "./pages/OrderPage";
import { HistoryPage } from "./pages/HistoryPage";
import { AdminDashboard } from "./pages/AdminDashboard";
import { AdminProducts } from "./pages/AdminProducts";
import { AdminUsers } from "./pages/AdminUsers";
import { AdminOrders } from "./pages/AdminOrders";
export type Session = { username: string; fullName: string; role: Role };
export default function App() {
  const [session, setSession] = useState<Session | null>(() => {
    try {
      return JSON.parse(localStorage.getItem("amulkart_user") || "null");
    } catch {
      return null;
    }
  });
  const [error, setError] = useState("");
  const nav = useNavigate();
  const login = async (username: string, password: string) => {
    try {
      const { data } = await api.post("/auth/login", { username, password });
      localStorage.setItem("amulkart_token", data.token);
      const s = {
        username: data.username,
        fullName: data.fullName,
        role: data.role as Role,
      };
      localStorage.setItem("amulkart_user", JSON.stringify(s));
      setSession(s);
      nav("/");
    } catch (e) {
      setError(messageOf(e));
      throw e;
    }
  };
  const logout = () => {
    localStorage.removeItem("amulkart_token");
    localStorage.removeItem("amulkart_user");
    setSession(null);
    nav("/login");
  };
  useEffect(() => {
    const handler = () => {
      setSession(null);
      nav("/login");
    };
    window.addEventListener("amulkart:unauthorized", handler);
    return () => window.removeEventListener("amulkart:unauthorized", handler);
  }, [nav]);
  if (!session)
    return (
      <AuthPage onLogin={login} error={error} clearError={() => setError("")} />
    );
  return (
    <Shell session={session} onLogout={logout}>
      <Routes>
        <Route
          path="/"
          element={
            session.role === "ADMIN" ? (
              <AdminDashboard />
            ) : (
              <UserDashboard session={session} />
            )
          }
        />
        {session.role === "USER" ? (
          <>
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/order" element={<OrderPage />} />
            <Route path="/history" element={<HistoryPage />} />
          </>
        ) : (
          <>
            <Route path="/products" element={<AdminProducts />} />
            <Route path="/users" element={<AdminUsers />} />
            <Route path="/orders" element={<AdminOrders />} />
          </>
        )}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Shell>
  );
}
