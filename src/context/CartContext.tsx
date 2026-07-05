'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string | null;
  isVeg: boolean;
}

interface CartContextType {
  cartItems: CartItem[];
  restaurantId: string | null;
  restaurantName: string | null;
  addToCart: (item: any, restaurantId: string, restaurantName: string) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [restaurantName, setRestaurantName] = useState<string | null>(null);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('cravebite_cart');
    const savedRestId = localStorage.getItem('cravebite_cart_restaurant_id');
    const savedRestName = localStorage.getItem('cravebite_cart_restaurant_name');

    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (e) {
        console.error('Failed to parse saved cart');
      }
    }
    if (savedRestId) setRestaurantId(savedRestId);
    if (savedRestName) setRestaurantName(savedRestName);
  }, []);

  // Sync cart to localStorage on change
  const saveCart = (items: CartItem[], restId: string | null, restName: string | null) => {
    setCartItems(items);
    setRestaurantId(restId);
    setRestaurantName(restName);

    localStorage.setItem('cravebite_cart', JSON.stringify(items));
    if (restId) {
      localStorage.setItem('cravebite_cart_restaurant_id', restId);
    } else {
      localStorage.removeItem('cravebite_cart_restaurant_id');
    }
    if (restName) {
      localStorage.setItem('cravebite_cart_restaurant_name', restName);
    } else {
      localStorage.removeItem('cravebite_cart_restaurant_name');
    }
  };

  const addToCart = (item: any, itemRestaurantId: string, itemRestaurantName: string) => {
    // If adding from a different restaurant, enforce single restaurant policy by clearing the cart first
    if (restaurantId && restaurantId !== itemRestaurantId) {
      const confirmClear = window.confirm(
        `Your cart contains items from "${restaurantName}". Clear your cart and add items from "${itemRestaurantName}" instead?`
      );
      if (!confirmClear) return;
      
      const newItems = [{
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: 1,
        imageUrl: item.imageUrl,
        isVeg: item.isVeg,
      }];
      saveCart(newItems, itemRestaurantId, itemRestaurantName);
      return;
    }

    const existingIndex = cartItems.findIndex((i) => i.id === item.id);
    let newItems = [...cartItems];

    if (existingIndex > -1) {
      newItems[existingIndex].quantity += 1;
    } else {
      newItems.push({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: 1,
        imageUrl: item.imageUrl,
        isVeg: item.isVeg,
      });
    }

    saveCart(newItems, itemRestaurantId, itemRestaurantName);
  };

  const removeFromCart = (itemId: string) => {
    const newItems = cartItems.filter((item) => item.id !== itemId);
    if (newItems.length === 0) {
      saveCart([], null, null);
    } else {
      saveCart(newItems, restaurantId, restaurantName);
    }
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }

    const newItems = cartItems.map((item) =>
      item.id === itemId ? { ...item, quantity } : item
    );
    saveCart(newItems, restaurantId, restaurantName);
  };

  const clearCart = () => {
    saveCart([], null, null);
  };

  const totalItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        restaurantId,
        restaurantName,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
