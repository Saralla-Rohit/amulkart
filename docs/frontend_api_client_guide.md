# Frontend API Client & Page Mapping

[<- Back to README](../README.md)

## Axios Client (`frontend/src/api/client.ts`)
* **Base URL:** `import.meta.env.VITE_API_URL || "http://localhost:8080/api"`
* **Request interceptor:** Reads `amulkart_token` from `localStorage` and attaches `Authorization: Bearer <token>`.
* **Response interceptor:** On `401 Unauthorized` (excluding `/auth/login` so wrong passwords stay on the login form), clears `localStorage` and dispatches `amulkart:unauthorized` to log the user out.
* **`messageOf(error)`:** Extracts `error.response?.data?.message` or falls back to a friendly message.

## Environment Variables (Optional)
Create `frontend/.env.local` only if pointing to a non-localhost backend:
```env
VITE_API_URL=http://localhost:8080/api
VITE_API_ORIGIN=http://localhost:8080
```

## Pages -> API Endpoints
| Page | Role | Endpoints Called |
| :--- | :--- | :--- |
| `AuthPage.tsx` | Public | `POST /auth/login`, `POST /auth/register` |
| `UserDashboard.tsx` | `USER` | `GET /user/products`, `GET /user/orders/today`, `POST /user/orders/today/items` |
| `ProductsPage.tsx` | `USER` | `GET /user/products`, `POST /user/orders/today/items` |
| `OrderPage.tsx` | `USER` | `GET /user/orders/today`, `POST /user/orders`, `PUT /user/orders/today` (save & clear) |
| `HistoryPage.tsx` | `USER` | `GET /user/orders/history` |
| `AdminDashboard.tsx` | `ADMIN` | `GET /admin/analytics/daily`, `GET /admin/orders/today`, `GET /admin/users` |
| `AdminOrders.tsx` | `ADMIN` | `GET /admin/orders/today`, `GET /admin/orders` |
| `AdminProducts.tsx` | `ADMIN` | `GET/POST/PUT /admin/products`, `POST /admin/products/images` |
| `AdminUsers.tsx` | `ADMIN` | `GET /admin/users`, `GET /admin/users/pending`, `POST /admin/users`, `PUT /admin/users/{id}/approve\|reject\|active` |