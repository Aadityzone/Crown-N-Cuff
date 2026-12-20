import React, { createContext, useState, useEffect, useContext } from 'react';
import { useAuth } from './AuthContext';
import api from '../services/api';

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load wishlist
  const loadWishlist = async () => {
    if (!user) {
      // Guest: Load from LocalStorage
      const localWish = localStorage.getItem('crown_cuff_wishlist');
      if (localWish) {
        setWishlist(JSON.parse(localWish));
      } else {
        setWishlist([]);
      }
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.get('/api/wishlist');
      setWishlist(data || []);
    } catch (error) {
      console.error('Error loading wishlist:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWishlist();
  }, [user]);

  // Sync wishlist on login
  useEffect(() => {
    const syncWishlist = async () => {
      if (user) {
        const localWish = localStorage.getItem('crown_cuff_wishlist');
        if (localWish) {
          const itemsToSync = JSON.parse(localWish);
          try {
            for (const item of itemsToSync) {
              const itemId = item._id || item;
              await api.post(`/api/wishlist/${itemId}`);
            }
            localStorage.removeItem('crown_cuff_wishlist');
            loadWishlist();
          } catch (err) {
            console.error('Error syncing wishlist:', err);
          }
        }
      }
    };
    syncWishlist();
  }, [user]);

  const addToWishlist = async (product) => {
    const productId = product._id;
    try {
      if (user) {
        const { data } = await api.post(`/api/wishlist/${productId}`);
        setWishlist(data || []);
      } else {
        const updated = [...wishlist];
        if (!updated.some((item) => item._id === productId)) {
          updated.push(product);
          setWishlist(updated);
          localStorage.setItem('crown_cuff_wishlist', JSON.stringify(updated));
        }
      }
    } catch (error) {
      console.error('Error adding to wishlist:', error);
    }
  };

  const removeFromWishlist = async (productId) => {
    try {
      if (user) {
        const { data } = await api.delete(`/api/wishlist/${productId}`);
        setWishlist(data || []);
      } else {
        const updated = wishlist.filter((item) => item._id !== productId);
        setWishlist(updated);
        localStorage.setItem('crown_cuff_wishlist', JSON.stringify(updated));
      }
    } catch (error) {
      console.error('Error removing from wishlist:', error);
    }
  };

  const isInWishlist = (productId) => {
    return wishlist.some((item) => (item._id || item) === productId);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        loading,
        addToWishlist,
        removeFromWishlist,
        isInWishlist
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
