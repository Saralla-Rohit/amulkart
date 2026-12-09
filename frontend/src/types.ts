export type Role = "ADMIN" | "USER";
export type Product = {
  id: number;
  name: string;
  description?: string;
  imageUrl?: string;
  price: number;
  unit: string;
  type: "REGULAR" | "LIMITED";
  featured: boolean;
  active: boolean;
  feedVisible: boolean;
  outOfStock?: boolean;
  availableQuantity?: number;
};
export type OrderLine = {
  productId: number;
  productName: string;
  unit: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  type: "REGULAR" | "LIMITED";
};
export type DailyOrder = {
  id: number;
  date: string;
  orderType: "MANUAL" | "AUTO_GENERATED";
  total: number;
  createdAt: string;
  updatedAt: string;
  items: OrderLine[];
  regularEditingOpen: boolean;
  customerName?: string;
  username?: string;
};
export type AppUser = {
  id: number;
  username: string;
  fullName: string;
  mobileNumber: string;
  role: Role;
  accountStatus: string;
  active: boolean;
};
