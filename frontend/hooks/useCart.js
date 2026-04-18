'use client'

import useCartStore from '@/store/cartStore'
import { useAuth } from '@/context/AuthContext'

export function useCart() {
  const { isAuthenticated } = useAuth()
  const store = useCartStore()
  
  return {
    ...store,
    // Wrapper actions to automatically pass isAuthenticated
    addItem: (product, quantity) => store.addItem(product, quantity, isAuthenticated),
    updateQuantity: (itemId, quantity) => store.updateQuantity(itemId, quantity, isAuthenticated),
    removeItem: (itemId) => store.removeItem(itemId, isAuthenticated),
    clearCart: () => store.clearCart(isAuthenticated),
    // Standard getters
    items: store.items,
    isOpen: store.isOpen,
    isLoading: store.isLoading,
    totalItems: () => store.totalItems(),
    totalPrice: () => store.totalPrice(),
    openCart: store.openCart,
    closeCart: store.closeCart,
    toggleCart: store.toggleCart,
    syncCart: store.syncCart,
  }
}