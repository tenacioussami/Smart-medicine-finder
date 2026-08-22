import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([]); // { medicine, pharmacyId, pharmacyName, price, qty }

  useEffect(() => {
    const stored = localStorage.getItem('smf_cart');
    if (stored) { try { setItems(JSON.parse(stored)); } catch {} }
  }, []);

  const persist = (next) => { setItems(next); localStorage.setItem('smf_cart', JSON.stringify(next)); };

  const addItem = (medicine, listing, pharmacyName) => {
    setItems(prev => {
      const key = `${medicine.id}-${listing.pharmacyId}`;
      const existing = prev.find(i => i.key === key);
      let next;
      if (existing) {
        next = prev.map(i => i.key === key ? { ...i, qty: i.qty + 1 } : i);
      } else {
        next = [...prev, { key, medicine, pharmacyId: listing.pharmacyId, pharmacyName, price: listing.price, qty: 1 }];
      }
      localStorage.setItem('smf_cart', JSON.stringify(next));
      return next;
    });
  };

  const removeItem = (key) => persist(items.filter(i => i.key !== key));

  const updateQty = (key, qty) => {
    if (qty < 1) return removeItem(key);
    persist(items.map(i => i.key === key ? { ...i, qty } : i));
  };

  const clearCart = () => persist([]);

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const itemCount = items.reduce((s, i) => s + i.qty, 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQty, clearCart, subtotal, itemCount }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be inside CartProvider');
  return ctx;
};
