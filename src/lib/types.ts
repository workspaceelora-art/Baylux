export type Locale = "fr" | "en" | "ar";
export const LOCALES: Locale[] = ["fr", "ar", "en"];
export type Gender = "men" | "women";
export type Translated = Partial<Record<Locale, string>>;

export type OrderStatus = "new" | "confirmed" | "preparing" | "shipped" | "delivered" | "cancelled";
export const ORDER_STATUSES: OrderStatus[] = ["new", "confirmed", "preparing", "shipped", "delivered", "cancelled"];
export type ReviewStatus = "pending" | "approved" | "rejected";

export interface Category {
  id: string;
  gender: Gender;
  slug: string;
  name: Translated;
  sort_order: number;
}

export interface ProductColor {
  name: Translated;
  hex: string;
}

export interface Product {
  id: string;
  slug: string;
  name: Translated;
  description: Translated;
  details: Translated;
  price: number;
  compare_at_price: number | null;
  stock: number;
  gender: Gender;
  category_id: string | null;
  images: string[];
  colors: ProductColor[];
  variations: Translated[];
  is_featured: boolean;
  is_best_seller: boolean;
  is_new_arrival: boolean;
  active: boolean;
  created_at: string;
  category?: Category | null;
}

export interface Settings {
  whatsapp_number: string;
  contact_email: string | null;
  contact_phone: string | null;
  address: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  tiktok_url: string | null;
  logo_url: string | null;
  shipping_fee: number;
  enabled_languages: Locale[];
  default_language: Locale;
}

export interface Banner {
  id: string;
  image_url: string;
  title: Translated;
  subtitle: Translated;
  link: string | null;
  sort_order: number;
  active: boolean;
}

export interface Review {
  id: string;
  product_id: string | null;
  name: string;
  rating: number;
  comment: string;
  status: ReviewStatus;
  created_at: string;
}

export interface OrderItem {
  id?: string;
  product_id?: string | null;
  product_name: string;
  product_slug: string | null;
  product_image: string | null;
  color: string | null;
  variation: string | null;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface Order {
  id: string;
  order_number: string;
  public_ref?: string;
  user_id?: string | null;
  full_name: string;
  phone: string;
  city: string;
  address: string;
  notes?: string | null;
  language?: Locale;
  status: OrderStatus;
  subtotal: number;
  shipping: number;
  total: number;
  created_at: string;
  updated_at?: string;
  items?: OrderItem[];
  order_items?: OrderItem[];
  order_status_history?: { status: OrderStatus; created_at: string }[];
}

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  city: string | null;
  address: string | null;
  preferred_language: Locale;
  role: "customer" | "admin";
}
