export type MenuCategory =
  | "kaapi"
  | "chai"
  | "espresso"
  | "bakery"
  | "kitchen"
  | "roastery";

export type DietaryTag =
  | "Pure Veg"
  | "Jain"
  | "Eggless"
  | "Vegan"
  | "Gluten-Free"
  | "Caffeine-Free"
  | "Bestseller"
  | "Signature"
  | "New"
  | "Seasonal"
  | "Rare Lot";

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  description: string;
  price: number; // INR
  isVeg: boolean;
  isJain?: boolean;
  tags: DietaryTag[];
  telemetry?: string;
  tastingNotes?: string[];
  calories?: number;
  caffeineMg?: number;
  origin?: string;
  process?: string;
  altitude?: string;
  image: string;
  gradient: string;
  soldOut?: boolean;
  featured?: boolean;
  customizable?: boolean;
  isBean?: boolean;
  pairWithIds?: string[];
}

export interface CartModifierSelection {
  size?: "Regular" | "Medium" | "Large";
  milk?: "Toned Milk" | "Full Cream" | "Oat" | "Almond" | "Soy";
  shots?: "Standard" | "Extra Strong" | "Double Shot" | "Decaf";
  syrups?: string[];
  sweetness?: number;
  ice?: "Hot" | "Regular Ice" | "Less Ice" | "No Ice";
  grind?: "Whole Bean" | "South Indian Filter" | "Espresso" | "Pour-Over" | "French Press";
  subscribe?: "one-time" | "weekly" | "biweekly" | "monthly";
  notes?: string;
}

export interface CartItem {
  cartId: string;
  itemId: string;
  name: string;
  image: string;
  unitPrice: number;
  quantity: number;
  modifiers: CartModifierSelection;
}

export type OrderMode = "pickup" | "dine-in" | "delivery";
export type PaymentMethod = "upi-gpay" | "upi-phonepe" | "upi-paytm" | "upi-qr" | "counter-cash";
export type OrderStatus = "new" | "brewing" | "ready" | "completed" | "cancelled";

export interface OrderRecord {
  id: string;
  code: string;
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  gstin?: string;
  paymentMethod?: PaymentMethod;
  mode: OrderMode;
  tableNumber?: string;
  deliveryAddress?: string;
  scheduledFor: string;
  items: {
    name: string;
    quantity: number;
    unitPrice: number;
    summary: string;
  }[];
  subtotal: number;
  discount: number;
  tip: number;
  tax: number; // 5% GST (CGST 2.5% + SGST 2.5%)
  total: number;
  promoCode?: string;
  status: OrderStatus;
  rush?: boolean;
  createdAt: number;
}

export type FloorZone = "Window Bar" | "Roastery Lounge" | "AC Study Booths" | "Terrace Courtyard";
export type ReservationStatus = "pending" | "confirmed" | "seated" | "completed" | "no-show";

export interface Reservation {
  id: string;
  code: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  partySize: number;
  zone: FloorZone;
  tableId: string;
  occasion: "Work" | "Date" | "Birthday" | "Adda / Friends" | "Meeting" | "Casual";
  notes?: string;
  status: ReservationStatus;
  createdAt: number;
}

export interface CafeTable {
  id: string;
  label: string;
  zone: FloorZone;
  seats: number;
  status: "available" | "reserved" | "seated" | "cleaning";
}

export interface InventoryItem {
  id: string;
  name: string;
  category: "Beans" | "Dairy & Alt" | "Masala & Syrups" | "Packaging" | "Bakery";
  current: number;
  capacity: number;
  unit: string;
  reorderAt: number;
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  ordersCount: number;
  lifetimeSpend: number;
  stamps: number;
  tier: "Chai Lover" | "Dialed-In" | "Estate Circle";
  lastVisit: string;
}

export interface CafeEvent {
  id: string;
  title: string;
  dateLabel: string;
  timeLabel: string;
  category: "Cupping" | "Open Mic" | "Workshop" | "Indie Live";
  price: number;
  seatsTotal: number;
  seatsTaken: number;
  description: string;
  image: string;
}

export interface CateringInquiry {
  id: string;
  contactName: string;
  company: string;
  email: string;
  phone?: string;
  date: string;
  guests: number;
  packageName: string;
  notes?: string;
  status: "new" | "reviewed" | "booked";
  createdAt: number;
}

export interface PromoCode {
  code: string;
  type: "percent" | "fixed";
  value: number;
  minOrder: number;
  active: boolean;
  description: string;
}

export interface CafeSettings {
  name: string;
  tagline: string;
  isOpen: boolean;
  waitMinutes: number;
  announcement: string;
  address: string;
  phone: string;
  whatsapp: string;
  upiId: string;
  gstNumber: string;
  email: string;
  wifiName: string;
  hoursWeekday: string;
  hoursWeekend: string;
  taxRate: number; // 0.05 GST
  deliveryFee: number;
  soundAlerts: boolean;
}