# Product Image Upload Pipeline

[<- Back to README](../README.md)

## Upload & Serving Flow
```text
AdminProducts.tsx
  │  multipart/form-data (file)
  ▼
ProductImageController ──► empty? / type? / >5MB? / traversal?
  │  valid                      │ invalid -> ApiException.bad (400)
  ▼
Save UUID file ──► ${app.upload-dir} (mounted to amulkart-uploads)
  │  returns { imageUrl: "/uploads/products/<uuid>.<ext>" }
  ▼
StaticResourceConfig reads same ${app.upload-dir} ──► serves /uploads/products/**
```

## How It Works
Currently each product supports **one single image** (`products.image_url`).

1. Admin selects a file in `AdminProducts.tsx`.
2. Frontend sends `multipart/form-data` to `POST /api/admin/products/images`.
3. `ProductImageController` validates:
   * File is not empty
   * Content-Type is `image/jpeg`, `image/png`, `image/webp`, or `image/avif`
   * Size is **<= 5 MB**
   * Resolved path stays inside the upload folder (prevents path traversal)
   * Invalid inputs throw `ApiException.bad(...)` -> clean `400 Bad Request`
4. File is saved as `<UUID>.<ext>` under `${app.upload-dir:uploads/products}` and returns `{ "imageUrl": "/uploads/products/<UUID>.<ext>" }`.
5. `StaticResourceConfig` reads the **exact same** `${app.upload-dir:uploads/products}` property to serve `/uploads/products/**` publicly.

## Persisting Uploads in Docker
Always mount a named volume when running the container with `--rm`, otherwise uploaded images disappear on container stop:
```bash
-v amulkart-uploads:/app/uploads
```