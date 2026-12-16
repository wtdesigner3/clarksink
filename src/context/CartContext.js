'use client';
import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('clark_cart');
      if (saved) setItems(JSON.parse(saved));
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      localStorage.setItem('clark_cart', JSON.stringify(items));
    }
  }, [items, hydrated]);

  function addItem(item) {
    setItems((prev) => {
      const idx = prev.findIndex(
        (x) => x.productId === item.productId && x.variationId === (item.variationId || '0')
      );
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + (item.quantity || 1) };
        return updated;
      }
      return [...prev, { ...item, variationId: item.variationId || '0', quantity: item.quantity || 1 }];
    });
  }

  function updateQuantity(productId, variationId, quantity) {
    if (quantity < 1) return removeItem(productId, variationId);
    setItems((prev) =>
      prev.map((x) =>
        x.productId === productId && x.variationId === variationId ? { ...x, quantity } : x
      )
    );
  }

  function removeItem(productId, variationId) {
    setItems((prev) =>
      prev.filter((x) => !(x.productId === productId && x.variationId === variationId))
    );
  }

  function clearCart() {
    setItems([]);
  }

  const subtotal = items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1), 0);
  const count = items.length;

  return (
    <CartContext.Provider
      value={{ items, count, subtotal, addItem, updateQuantity, removeItem, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
