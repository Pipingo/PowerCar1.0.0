import React, { createContext, useState } from 'react';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);

  const addToCart = (product) => {
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
      setCart(cart.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
    } else {
      setCart(cart.map(item =>
        item.id === productId
          ? { ...item, quantity }
          : item
      ));
    }
  };

  const clearCart = () => {
    setCart([]);
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => {
      const normalizedPrice = String(item.price || '0');
      const match = normalizedPrice.match(/\d+(\.\d+)?/);
      const price = match ? parseFloat(match[0]) : 0;
      return total + (price * (item.quantity || 1));
    }, 0).toFixed(2);
  };

  // 🆕 Multi-Tenant: Limpiar carrito de un taller específico
  // Útil cuando usuario cambia de taller para no mezclar items
  const clearCartByWorkshop = (workshopId) => {
    setCart(cart.filter(item => item.workshopId !== workshopId));
  };

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, clearCartByWorkshop, getTotalPrice }}>
      {children}
    </CartContext.Provider>
  );
};
