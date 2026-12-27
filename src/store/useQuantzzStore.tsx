"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  INITIAL_CATERING,
  INITIAL_CUSTOMERS,
  INITIAL_EVENTS,
  INITIAL_INVENTORY,
  INITIAL_MENU,
  INITIAL_ORDERS,
  INITIAL_PROMOS,
  INITIAL_RESERVATIONS,
  INITIAL_SETTINGS,
  INITIAL_TABLES,
} from "@/data/seed";
import type {
  CafeEvent,
  CafeSettings,
  CafeTable,
  CartItem,
  CartModifierSelection,
  CateringInquiry,
  CustomerProfile,
  InventoryItem,
  MenuItem,
  OrderMode,
  OrderRecord,
  OrderStatus,
  PromoCode,
  Reservation,
  ReservationStatus,
} from "@/lib/types";
import { computeModifierDelta, summarizeModifiers } from "@/lib/utils";

const STORAGE_KEY = "quantzz_cafe_pune_v3";
const CHANNEL_NAME = "quantzz-cafe-sync";

interface PersistedState {
  menu: MenuItem[];
  orders: OrderRecord[];
  tables: CafeTable[];
  reservations: Reservation[];
  inventory: InventoryItem[];
  customers: CustomerProfile[];
  events: CafeEvent[];
  catering: CateringInquiry[];
  promos: PromoCode[];
  settings: CafeSettings;
  userStamps: number;
  memberName: string;
  memberPhoto: string | null;
}

const DEFAULT_STATE: PersistedState = {
  menu: INITIAL_MENU,
  orders: INITIAL_ORDERS,
  tables: INITIAL_TABLES,
  reservations: INITIAL_RESERVATIONS,
  inventory: INITIAL_INVENTORY,
  customers: INITIAL_CUSTOMERS,
  events: INITIAL_EVENTS,
  catering: INITIAL_CATERING,
  promos: INITIAL_PROMOS,
  settings: INITIAL_SETTINGS,
  userStamps: 6,
  memberName: "Quantzz Insider",
  memberPhoto: null,
};

interface ToastMsg {
  id: string;
  title: string;
  subtitle?: string;
  tone?: "amber" | "matcha" | "ember";
}

interface QuantzzContextValue extends PersistedState {
  hydrated: boolean;
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  cartCount: number;
  cartSubtotal: number;
  activeOrderId: string | null;
  setActiveOrderId: (id: string | null) => void;
  adminAuthed: boolean;
  loginAdmin: (pin: string) => boolean;
  logoutAdmin: () => void;
  toast: ToastMsg | null;
  pushToast: (t: Omit<ToastMsg, "id">) => void;
  addToCart: (item: MenuItem, modifiers?: CartModifierSelection, quantity?: number) => void;
  updateCartQty: (cartId: string, delta: number) => void;
  removeFromCart: (cartId: string) => void;
  clearCart: () => void;
  placeOrder: (payload: {
    customerName: string;
    customerEmail?: string; customerPhone?: string; gstin?: string; paymentMethod?: "upi-gpay" | "upi-phonepe" | "upi-paytm" | "upi-qr" | "counter-cash";
    mode: OrderMode;
    tableNumber?: string;
    deliveryAddress?: string;
    scheduledFor: string;
    tipPercent: number;
    promoCode?: string;
  }) => OrderRecord;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  toggleOrderRush: (orderId: string) => void;
  toggleSoldOut: (itemId: string) => void;
  addMenuItem: (item: Omit<MenuItem, "id">) => void;
  updateMenuItem: (itemId: string, patch: Partial<MenuItem>) => void;
  deleteMenuItem: (itemId: string) => void;
  createReservation: (payload: Omit<Reservation, "id" | "code" | "status" | "createdAt">) => Reservation;
  updateReservationStatus: (resId: string, status: ReservationStatus) => void;
  setTableStatus: (tableId: string, status: CafeTable["status"]) => void;
  adjustInventory: (invId: string, delta: number) => void;
  addStamp: (count?: number) => void;
  setMemberProfile: (patch: { memberName?: string; memberPhoto?: string | null }) => void;
  redeemStampReward: () => boolean;
  adjustCustomerStamps: (customerId: string, delta: number) => void;
  rsvpEvent: (eventId: string) => boolean;
  submitCatering: (payload: Omit<CateringInquiry, "id" | "status" | "createdAt">) => void;
  updateCateringStatus: (id: string, status: CateringInquiry["status"]) => void;
  togglePromoActive: (code: string) => void;
  addPromo: (promo: PromoCode) => void;
  updateSettings: (patch: Partial<CafeSettings>) => void;
  resetDemoData: () => void;
}

const QuantzzContext = createContext<QuantzzContextValue | null>(null);

export function QuantzzProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [adminAuthed, setAdminAuthed] = useState(false);
  const [toast, setToast] = useState<ToastMsg | null>(null);
  const channelRef = useRef<BroadcastChannel | null>(null);

  const pushToast = useCallback((t: Omit<ToastMsg, "id">) => {
    const id = Math.random().toString(36).slice(2, 9);
    setToast({ ...t, id });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3200);
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        setState((prev) => ({ ...prev, ...parsed }));
      }
      const savedCart = localStorage.getItem("quantzz_cart_pune_v3");
      if (savedCart) setCart(JSON.parse(savedCart));
      const savedOrder = localStorage.getItem("quantzz_last_order_pune_v3");
      if (savedOrder) setActiveOrderId(savedOrder);
      const savedAuth = sessionStorage.getItem("quantzz_admin_auth");
      if (savedAuth === "1") setAdminAuthed(true);
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }

    if (typeof BroadcastChannel !== "undefined") {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = ch;
      ch.onmessage = (ev) => {
        if (ev.data?.type === "SYNC" && ev.data.state) {
          setState(ev.data.state as PersistedState);
        }
      };
      return () => ch.close();
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("quantzz_cart_pune_v3", JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart, hydrated]);

  const commit = useCallback((updater: (prev: PersistedState) => PersistedState) => {
    setState((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      channelRef.current?.postMessage({ type: "SYNC", state: next });
      return next;
    });
  }, []);

  const addToCart = useCallback(
    (item: MenuItem, modifiers: CartModifierSelection = {}, quantity = 1) => {
      if (item.soldOut) {
        pushToast({ title: `${item.name} is sold out`, tone: "ember" });
        return;
      }
      const baseDelta = computeModifierDelta(modifiers);
      let unitPrice = item.price + baseDelta;
      if (modifiers.subscribe && modifiers.subscribe !== "one-time") {
        unitPrice = +(unitPrice * 0.85).toFixed(2);
      } else {
        unitPrice = +unitPrice.toFixed(2);
      }
      const key = `${item.id}::${JSON.stringify(modifiers)}`;
      setCart((prev) => {
        const existing = prev.find((c) => c.cartId === key);
        if (existing) {
          return prev.map((c) => (c.cartId === key ? { ...c, quantity: c.quantity + quantity } : c));
        }
        return [
          ...prev,
          { cartId: key, itemId: item.id, name: item.name, image: item.image, unitPrice, quantity, modifiers },
        ];
      });
      pushToast({ title: `Added ${item.name}`, subtitle: summarizeModifiers(modifiers), tone: "amber" });
    },
    [pushToast]
  );

  const updateCartQty = useCallback((cartId: string, delta: number) => {
    setCart((prev) =>
      prev.map((c) => (c.cartId === cartId ? { ...c, quantity: c.quantity + delta } : c)).filter((c) => c.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((cartId: string) => {
    setCart((prev) => prev.filter((c) => c.cartId !== cartId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = useMemo(() => cart.reduce((sum, c) => sum + c.quantity, 0), [cart]);
  const cartSubtotal = useMemo(() => cart.reduce((sum, c) => sum + c.unitPrice * c.quantity, 0), [cart]);

  const placeOrder = useCallback(
    (payload: {
      customerName: string;
      customerEmail?: string; customerPhone?: string; gstin?: string; paymentMethod?: "upi-gpay" | "upi-phonepe" | "upi-paytm" | "upi-qr" | "counter-cash";
      mode: OrderMode;
      tableNumber?: string;
      deliveryAddress?: string;
      scheduledFor: string;
      tipPercent: number;
      promoCode?: string;
    }) => {
      const subtotal = +cart.reduce((s, c) => s + c.unitPrice * c.quantity, 0).toFixed(2);
      let discount = 0;
      const cleanPromo = payload.promoCode?.trim().toUpperCase();
      if (cleanPromo) {
        const found = state.promos.find((p) => p.code === cleanPromo && p.active && subtotal >= p.minOrder);
        if (found) {
          discount = found.type === "percent" ? +((subtotal * found.value) / 100).toFixed(2) : Math.min(found.value, subtotal);
        }
      }
      const delivery = payload.mode === "delivery" ? state.settings.deliveryFee : 0;
      const taxable = Math.max(0, subtotal - discount);
      const tax = +(taxable * state.settings.taxRate).toFixed(2);
      const tip = +((taxable * payload.tipPercent) / 100).toFixed(2);
      const total = +(taxable + tax + tip + delivery).toFixed(2);
      const codeNum = 405 + state.orders.length;

      const order: OrderRecord = {
        id: `ord-${Date.now()}`,
        code: `#QZ-${codeNum}`,
        customerName: payload.customerName || "Guest",
        customerEmail: payload.customerEmail, customerPhone: payload.customerPhone, gstin: payload.gstin, paymentMethod: payload.paymentMethod,
        mode: payload.mode,
        tableNumber: payload.tableNumber,
        deliveryAddress: payload.deliveryAddress,
        scheduledFor: payload.scheduledFor,
        items: cart.map((c) => ({
          name: c.name,
          quantity: c.quantity,
          unitPrice: c.unitPrice,
          summary: summarizeModifiers(c.modifiers),
        })),
        subtotal,
        discount,
        tip,
        tax,
        total,
        promoCode: discount > 0 ? cleanPromo : undefined,
        status: "new",
        createdAt: Date.now(),
      };

      commit((prev) => ({
        ...prev,
        orders: [order, ...prev.orders],
        userStamps: Math.min(10, prev.userStamps + 1),
      }));
      setCart([]);
      setActiveOrderId(order.id);
      try {
        localStorage.setItem("quantzz_last_order_pune_v3", order.id);
      } catch {
        // ignore
      }
      pushToast({ title: `Order ${order.code} sent to bar!`, subtitle: "+1 Quantzz Stamp earned", tone: "matcha" });
      return order;
    },
    [cart, commit, pushToast, state.orders.length, state.promos, state.settings.deliveryFee, state.settings.taxRate]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      commit((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
      }));
    },
    [commit]
  );

  const toggleOrderRush = useCallback(
    (orderId: string) => {
      commit((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => (o.id === orderId ? { ...o, rush: !o.rush } : o)),
      }));
    },
    [commit]
  );

  const toggleSoldOut = useCallback(
    (itemId: string) => {
      commit((prev) => ({
        ...prev,
        menu: prev.menu.map((m) => (m.id === itemId ? { ...m, soldOut: !m.soldOut } : m)),
      }));
    },
    [commit]
  );

  const addMenuItem = useCallback(
    (item: Omit<MenuItem, "id">) => {
      const id = `item-${Date.now()}`;
      commit((prev) => ({ ...prev, menu: [{ ...item, id }, ...prev.menu] }));
      pushToast({ title: `Added "${item.name}" to menu`, tone: "matcha" });
    },
    [commit, pushToast]
  );

  const updateMenuItem = useCallback(
    (itemId: string, patch: Partial<MenuItem>) => {
      commit((prev) => ({
        ...prev,
        menu: prev.menu.map((m) => (m.id === itemId ? { ...m, ...patch } : m)),
      }));
    },
    [commit]
  );

  const deleteMenuItem = useCallback(
    (itemId: string) => {
      commit((prev) => ({ ...prev, menu: prev.menu.filter((m) => m.id !== itemId) }));
      pushToast({ title: "Menu item removed", tone: "ember" });
    },
    [commit, pushToast]
  );

  const createReservation = useCallback(
    (payload: Omit<Reservation, "id" | "code" | "status" | "createdAt">) => {
      const res: Reservation = {
        ...payload,
        id: `res-${Date.now()}`,
        code: `QZ-R${111 + state.reservations.length}`,
        status: "confirmed",
        createdAt: Date.now(),
      };
      commit((prev) => ({
        ...prev,
        reservations: [res, ...prev.reservations],
        tables: prev.tables.map((t) => (t.id === res.tableId ? { ...t, status: "reserved" } : t)),
      }));
      pushToast({ title: `Table reserved (${res.code})`, subtitle: `${res.zone} · ${res.time}`, tone: "matcha" });
      return res;
    },
    [commit, pushToast, state.reservations.length]
  );

  const updateReservationStatus = useCallback(
    (resId: string, status: ReservationStatus) => {
      commit((prev) => {
        const target = prev.reservations.find((r) => r.id === resId);
        return {
          ...prev,
          reservations: prev.reservations.map((r) => (r.id === resId ? { ...r, status } : r)),
          tables:
            target && status === "seated"
              ? prev.tables.map((t) => (t.id === target.tableId ? { ...t, status: "seated" } : t))
              : target && (status === "completed" || status === "no-show")
                ? prev.tables.map((t) => (t.id === target.tableId ? { ...t, status: "available" } : t))
                : prev.tables,
        };
      });
    },
    [commit]
  );

  const setTableStatus = useCallback(
    (tableId: string, status: CafeTable["status"]) => {
      commit((prev) => ({
        ...prev,
        tables: prev.tables.map((t) => (t.id === tableId ? { ...t, status } : t)),
      }));
    },
    [commit]
  );

  const adjustInventory = useCallback(
    (invId: string, delta: number) => {
      commit((prev) => ({
        ...prev,
        inventory: prev.inventory.map((item) =>
          item.id === invId
            ? { ...item, current: Math.max(0, Math.min(item.capacity, +(item.current + delta).toFixed(1))) }
            : item
        ),
      }));
    },
    [commit]
  );

  const setMemberProfile = useCallback((patch: { memberName?: string; memberPhoto?: string | null }) => {
    commit((prev) => ({ ...prev, ...patch }));
  }, [commit]);

  const addStamp = useCallback((count = 1) => {
    commit((prev) => ({ ...prev, userStamps: Math.min(10, prev.userStamps + count) }));
  }, [commit]);

  const redeemStampReward = useCallback(() => {
    if (state.userStamps < 10) return false;
    commit((prev) => ({ ...prev, userStamps: 0 }));
    pushToast({ title: "Free Signature Drink Unlocked!", subtitle: "Show code QUANTZZ-FREE at the bar", tone: "matcha" });
    return true;
  }, [commit, pushToast, state.userStamps]);

  const adjustCustomerStamps = useCallback(
    (customerId: string, delta: number) => {
      commit((prev) => ({
        ...prev,
        customers: prev.customers.map((c) =>
          c.id === customerId ? { ...c, stamps: Math.max(0, Math.min(10, c.stamps + delta)) } : c
        ),
      }));
    },
    [commit]
  );

  const rsvpEvent = useCallback(
    (eventId: string) => {
      const target = state.events.find((e) => e.id === eventId);
      if (!target || target.seatsTaken >= target.seatsTotal) return false;
      commit((prev) => ({
        ...prev,
        events: prev.events.map((e) => (e.id === eventId ? { ...e, seatsTaken: e.seatsTaken + 1 } : e)),
      }));
      pushToast({ title: "Seat reserved!", subtitle: target.title, tone: "matcha" });
      return true;
    },
    [commit, pushToast, state.events]
  );

  const submitCatering = useCallback(
    (payload: Omit<CateringInquiry, "id" | "status" | "createdAt">) => {
      const entry: CateringInquiry = { ...payload, id: `cat-${Date.now()}`, status: "new", createdAt: Date.now() };
      commit((prev) => ({ ...prev, catering: [entry, ...prev.catering] }));
      pushToast({ title: "Catering inquiry received!", subtitle: "We'll reply within 24 hours", tone: "matcha" });
    },
    [commit, pushToast]
  );

  const updateCateringStatus = useCallback(
    (id: string, status: CateringInquiry["status"]) => {
      commit((prev) => ({
        ...prev,
        catering: prev.catering.map((c) => (c.id === id ? { ...c, status } : c)),
      }));
    },
    [commit]
  );

  const togglePromoActive = useCallback(
    (code: string) => {
      commit((prev) => ({
        ...prev,
        promos: prev.promos.map((p) => (p.code === code ? { ...p, active: !p.active } : p)),
      }));
    },
    [commit]
  );

  const addPromo = useCallback(
    (promo: PromoCode) => {
      commit((prev) => ({ ...prev, promos: [{ ...promo, code: promo.code.toUpperCase() }, ...prev.promos] }));
      pushToast({ title: `Promo ${promo.code.toUpperCase()} created`, tone: "matcha" });
    },
    [commit, pushToast]
  );

  const updateSettings = useCallback(
    (patch: Partial<CafeSettings>) => {
      commit((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
    },
    [commit]
  );

  const resetDemoData = useCallback(() => {
    commit(() => DEFAULT_STATE);
    setCart([]);
    pushToast({ title: "Demo data reset to defaults", tone: "amber" });
  }, [commit, pushToast]);

  const loginAdmin = useCallback((pin: string) => {
    if (pin.trim() === "2026" || pin.trim().toLowerCase() === "demo") {
      setAdminAuthed(true);
      try {
        sessionStorage.setItem("quantzz_admin_auth", "1");
      } catch {
        // ignore
      }
      return true;
    }
    return false;
  }, []);

  const logoutAdmin = useCallback(() => {
    setAdminAuthed(false);
    try {
      sessionStorage.removeItem("quantzz_admin_auth");
    } catch {
      // ignore
    }
  }, []);

  return (
    <QuantzzContext.Provider
      value={{
        ...state,
        hydrated,
        cart,
        cartOpen,
        setCartOpen,
        cartCount,
        cartSubtotal,
        activeOrderId,
        setActiveOrderId,
        adminAuthed,
        loginAdmin,
        logoutAdmin,
        toast,
        pushToast,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        placeOrder,
        updateOrderStatus,
        toggleOrderRush,
        toggleSoldOut,
        addMenuItem,
        updateMenuItem,
        deleteMenuItem,
        createReservation,
        updateReservationStatus,
        setTableStatus,
        adjustInventory,
        addStamp,
        setMemberProfile,
        redeemStampReward,
        adjustCustomerStamps,
        rsvpEvent,
        submitCatering,
        updateCateringStatus,
        togglePromoActive,
        addPromo,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </QuantzzContext.Provider>
  );
}

export function useQuantzz() {
  const ctx = useContext(QuantzzContext);
  if (!ctx) throw new Error("useQuantzz must be used within QuantzzProvider");
  return ctx;
}
