"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getFoodById } from "@/lib/data/menu";
import type { CartItem, CartLine } from "@/lib/types";

type CartContextValue = {
  items: CartItem[];
  lines: CartLine[];
  itemCount: number;
  subtotal: number;
  addItem: (foodId: string, quantity?: number) => void;
  removeItem: (foodId: string) => void;
  setQuantity: (foodId: string, quantity: number) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function toLines(items: CartItem[]): CartLine[] {
  return items.flatMap((entry) => {
    const item = getFoodById(entry.foodId);
    if (!item) return [];
    return [
      {
        ...entry,
        item,
        lineTotal: item.price * entry.quantity,
      },
    ];
  });
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const addItem = useCallback((foodId: string, quantity = 1) => {
    if (quantity <= 0) return;
    setItems((prev) => {
      const existing = prev.find((entry) => entry.foodId === foodId);
      if (existing) {
        return prev.map((entry) =>
          entry.foodId === foodId
            ? { ...entry, quantity: entry.quantity + quantity }
            : entry,
        );
      }
      return [...prev, { foodId, quantity }];
    });
  }, []);

  const removeItem = useCallback((foodId: string) => {
    setItems((prev) => prev.filter((entry) => entry.foodId !== foodId));
  }, []);

  const setQuantity = useCallback((foodId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((entry) => entry.foodId !== foodId));
      return;
    }
    setItems((prev) => {
      const exists = prev.some((entry) => entry.foodId === foodId);
      if (!exists) return [...prev, { foodId, quantity }];
      return prev.map((entry) =>
        entry.foodId === foodId ? { ...entry, quantity } : entry,
      );
    });
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => {
    const lines = toLines(items);
    return {
      items,
      lines,
      itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
      subtotal: lines.reduce((sum, line) => sum + line.lineTotal, 0),
      addItem,
      removeItem,
      setQuantity,
      clearCart,
    };
  }, [items, addItem, removeItem, setQuantity, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
