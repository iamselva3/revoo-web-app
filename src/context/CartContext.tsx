import React, { createContext, useContext, useState, useEffect } from 'react';
import { RefurbishedProduct } from '../types';

export interface CartItem {
  product: RefurbishedProduct;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (product: RefurbishedProduct) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  totalCount: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const cached = localStorage.getItem('revoo_cart');
      if (!cached) return [];
      const parsed = JSON.parse(cached);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (entry): entry is CartItem =>
          Boolean(entry && entry.product && typeof entry.product._id === 'string' && typeof entry.quantity === 'number' && entry.quantity > 0)
      );
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('revoo_cart', JSON.stringify(items));
    } catch {
      // ignore storage quota/privacy mode errors
    }
  }, [items]);

  const addToCart = (product: RefurbishedProduct) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.product._id === product._id);
      if (existing) {
        return prev.map((i) =>
          i.product._id === product._id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setItems((prev) => prev.filter((i) => i.product._id !== productId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.product.salePrice * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        clearCart,
        totalCount,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};

