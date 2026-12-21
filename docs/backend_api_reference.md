# Backend API Reference

[<- Back to README](../README.md)

Base URL: **`http://localhost:8080`**  
Swagger UI: **`http://localhost:8080/swagger-ui.html`**

## Daily Order Lifecycle & Cutoff
```text
03:00 AM IST   DailyOrderScheduler copies previous order -> AUTO_GENERATED
     │
     ▼
Before 4 PM    REGULAR: editable, addable, can clear to 0
     │         LIMITED: editable while stock > 0
     ▼
04:00 PM IST   ── CUTOFF ─────────────────────────────────────────────
     │
     ▼
After 4 PM     REGULAR: LOCKED (400 if changed)
               LIMITED: still editable while stock > 0
```

## Auth (`/api/auth`) — Public
| Method | Endpoint | Body / Notes | Response |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | `{ username, password (8-72), fullName, mobileNumber (10-15 digits) }` | `201` `{ message }` |
| `POST` | `/api/auth/login` | `{ username, password }` | `200` `{ token, username, fullName, role }` |

## User (`/api/user`) — `ROLE_USER`
| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/user/dashboard` | User name, IST date, and today's order |
| `GET` | `/api/user/products` | Active & feed-visible products |
| `GET` | `/api/user/products/featured` | Featured visible products |
| `GET` | `/api/user/products/limited` | `LIMITED` (Gold) visible products |
| `GET` | `/api/user/orders/today` | Today's order (returns `exists: false` if not created yet) |
| `POST` | `/api/user/orders` | Creates/initializes today's order (copies previous order if present) |
| `PUT` | `/api/user/orders/today` | Updates full order `{ items: [{ productId, quantity }] }`; pass `items: []` to clear |
| `POST` | `/api/user/orders/today/items` | Adds item `{ productId, quantity }` (increments if already in order) |
| `GET` | `/api/user/orders/history` | Past daily orders before today |

## Admin (`/api/admin`) — `ROLE_ADMIN`
| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/admin/dashboard` | Analytics + customer counts (`totalCustomers`, `pendingCustomers`, `approvedCustomers`) |
| `GET` | `/api/admin/analytics/daily` | Today's order count, estimated revenue, product demand & revenue |
| `GET` | `/api/admin/orders/today` | All customer orders for today |
| `GET` | `/api/admin/orders` | Full order history sorted by date desc, created desc |
| `GET` | `/api/admin/products` | All products (including hidden/inactive & `availableQuantity`) |
| `POST` | `/api/admin/products` | Create product (`ProductRequest`) |
| `PUT` | `/api/admin/products/{id}` | Update product |
| `DELETE` | `/api/admin/products/{id}` | Soft-deactivate product (`active=false`, `feedVisible=false`) |
| `POST` | `/api/admin/products/images` | Multipart image upload (`file` field) -> `{ imageUrl }` |
| `GET` | `/api/admin/users` | All `ROLE_USER` accounts |
| `GET` | `/api/admin/users/pending` | Pending registrations |
| `POST` | `/api/admin/users` | Admin creates pre-approved customer |
| `PUT` | `/api/admin/users/{id}/approve` | Approve customer |
| `PUT` | `/api/admin/users/{id}/reject` | Reject customer |
| `PUT` | `/api/admin/users/{id}/active` | Body `{ active: true/false }` |

## Error Format (`GlobalExceptionHandler.java`)
All errors return JSON:
```json
{
  "timestamp": "2026-12-22T01:00:00Z",
  "message": "Human-readable error message"
}
```