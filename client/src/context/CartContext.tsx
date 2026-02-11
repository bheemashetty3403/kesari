import React, { createContext, useContext, useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

export interface CartItem {
  productId: number;
  name: string;
  weight: string;
  quantity: number;
  price: number;
  image: string;
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (productId: number, weight: string) => void;
  updateQuantity: (productId: number, weight: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalAmount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const { toast } = useToast();

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem("cart");
    if (saved) {
      try {
        setItems(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse cart", e);
      }
    }
  }, []);

  // Save to local storage on change
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(items));
  }, [items]);

  const addItem = (newItem: CartItem) => {
    setItems((current) => {
      const existing = current.find(
        (i) => i.productId === newItem.productId && i.weight === newItem.weight
      );
      if (existing) {
        toast({ title: "Updated Cart", description: `Increased quantity for ${newItem.name}` });
        return current.map((i) =>
          i.productId === newItem.productId && i.weight === newItem.weight
            ? { ...i, quantity: i.quantity + newItem.quantity }
            : i
        );
      }
      toast({ title: "Added to Cart", description: `${newItem.name} added to your cart.` });
      return [...current, newItem];
    });
  };

  const removeItem = (productId: number, weight: string) => {
    setItems((current) =>
      current.filter((i) => !(i.productId === productId && i.weight === weight))
    );
  };

  const updateQuantity = (productId: number, weight: string, quantity: number) => {
    if (quantity < 1) return;
    setItems((current) =>
      current.map((i) =>
        i.productId === productId && i.weight === weight
          ? { ...i, quantity }
          : i
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <CartContext.Provider
      value={{ items, addItem, removeItem, updateQuantity, clearCart, totalItems, totalAmount }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
}
