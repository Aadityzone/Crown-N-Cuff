import React, { createContext, useState, useEffect, useContext } from 'react';
import { useAuth } from './AuthContext';
import api from '../services/api';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load Cart
  const loadCart = async () => {
    setLoading(true);
    try {
      if (user) {
        // Logged In: Fetch from Database
        const { data } = await api.get('/api/cart');
        setCartItems(data.items || []);
      } else {
        // Guest: Fetch from LocalStorage
        const localCart = localStorage.getItem('crown_cuff_cart');
        if (localCart) {
          setCartItems(JSON.parse(localCart));
        } else {
          setCartItems([]);
        }
      }
    } catch (error) {
      console.error('Error loading cart:', error);
    } finally {
      setLoading(false);
    }
  };

  // Trigger loadCart whenever user state changes
  useEffect(() => {
    loadCart();
  }, [user]);

  // Sync guest cart with database on login
  useEffect(() => {
    const syncGuestCart = async () => {
      if (user && cartItems.length > 0) {
        const localCart = localStorage.getItem('crown_cuff_cart');
        if (localCart) {
          const itemsToSync = JSON.parse(localCart);
          try {
            // Push guest items to server
            for (const item of itemsToSync) {
              await api.post('/api/cart', {
                productId: item.product._id || item.product,
                quantity: item.quantity
              });
            }
            // Clear local storage and reload
            localStorage.removeItem('crown_cuff_cart');
            loadCart();
          } catch (err) {
            console.error('Error syncing guest cart:', err);
          }
        }
      }
    };

    if (user) {
      syncGuestCart();
    }
  }, [user]);

  // Save guest cart to localStorage
  const saveLocalCart = (items) => {
    setCartItems(items);
    localStorage.setItem('crown_cuff_cart', JSON.stringify(items));
  };

  // Add Item to Cart
  const addToCart = async (product, quantity = 1) => {
    try {
      if (user) {
        // Logged In: Save to Server
        const { data } = await api.post('/api/cart', {
          productId: product._id,
          quantity
        });
        setCartItems(data.items || []);
      } else {
        // Guest: Save to LocalStorage
        const updatedItems = [...cartItems];
        const existingItemIndex = updatedItems.findIndex(
          (item) => item.product._id === product._id
        );

        if (existingItemIndex > -1) {
          updatedItems[existingItemIndex].quantity += quantity;
        } else {
          updatedItems.push({ product, quantity });
        }
        saveLocalCart(updatedItems);
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      throw error;
    }
  };

  // Update Item Quantity
  const updateQuantity = async (productId, quantity) => {
    if (quantity <= 0) {
      return removeFromCart(productId);
    }
    
    try {
      if (user) {
        // Logged In: Update on Server
        const { data } = await api.put(`/api/cart/${productId}`, { quantity });
        setCartItems(data.items || []);
      } else {
        // Guest: Update in LocalStorage
        const updatedItems = cartItems.map((item) =>
          item.product._id === productId ? { ...item, quantity } : item
        );
        saveLocalCart(updatedItems);
      }
    } catch (error) {
      console.error('Error updating quantity:', error);
    }
  };

  // Remove Item
  const removeFromCart = async (productId) => {
    try {
      if (user) {
        // Logged In: Delete from Server
        const { data } = await api.delete(`/api/cart/${productId}`);
        setCartItems(data.items || []);
      } else {
        // Guest: Delete from LocalStorage
        const updatedItems = cartItems.filter(
          (item) => item.product._id !== productId
        );
        saveLocalCart(updatedItems);
      }
    } catch (error) {
      console.error('Error removing from cart:', error);
    }
  };

  // Clear Cart
  const clearCart = async () => {
    try {
      if (user) {
        await api.delete('/api/cart');
      }
      saveLocalCart([]);
      localStorage.removeItem('crown_cuff_cart');
    } catch (error) {
      console.error('Error clearing cart:', error);
    }
  };

  // Calculate Subtotals & Receipt
  const subtotal = cartItems.reduce((acc, item) => {
    const price = item.product?.price || 0;
    return acc + (price * item.quantity);
  }, 0);

  const discount = cartItems.reduce((acc, item) => {
    if (item.product?.discountPrice) {
      const diff = item.product.price - item.product.discountPrice;
      return acc + (diff * item.quantity);
    }
    return acc;
  }, 0);

  const discountedSubtotal = subtotal - discount;

  // Free shipping for orders above $500, else $50 flat luxury shipping
  const shipping = discountedSubtotal > 500 || discountedSubtotal === 0 ? 0 : 50;

  // Tax is 8% of discounted subtotal
  const tax = Math.round(discountedSubtotal * 0.08);

  const total = discountedSubtotal + shipping + tax;

  return (
    <CartContext.Provider
      value={{
        cartItems,
        loading,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        totals: {
          subtotal,
          discount,
          shipping,
          tax,
          total
        }
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
