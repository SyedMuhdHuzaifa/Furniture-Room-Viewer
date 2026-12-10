// CartContext.js
import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext();

export function useCart() {
  return useContext(CartContext);
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('showroom-shortlist') || '[]');
      return Array.isArray(stored) ? stored : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('showroom-shortlist', JSON.stringify(cartItems));
    } catch {
      // The shortlist still works in memory when browser storage is unavailable.
    }
  }, [cartItems]);

  const addToCart = (item) => {
    // Ensure each item has a unique ID (if not already assigned)
    const itemWithId = { ...item, id: item.url };
    setCartItems(prev => prev.some(saved => saved.id === itemWithId.id) ? prev : [...prev, itemWithId]);
  };

  const removeFromCart = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => setCartItems([]);

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}
