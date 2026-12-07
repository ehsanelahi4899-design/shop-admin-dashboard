export type Category = 'Audio' | 'Wearables' | 'Home' | 'Gaming' | 'Accessories';

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: Category;
  price: number;
  stock: number;
  rating: number;
  sold: number;
  createdAt: string; // ISO date
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
  productId: string;
  name: string;
  qty: number;
  price: number;
}

export interface Order {
  id: string;
  customer: string;
  email: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  date: string; // ISO date
  channel: 'Online' | 'Retail' | 'Marketplace';
}

export interface DaySales {
  date: string; // ISO date
  revenue: number;
  orders: number;
}

export type SortKey = 'name' | 'price' | 'stock' | 'sold' | 'createdAt';
export type SortDir = 'asc' | 'desc';

export interface ProductFilters {
  query: string;
  category: Category | 'All';
  sortKey: SortKey;
  sortDir: SortDir;
}
