'use client'

import { createContext, useContext, useEffect, useState } from 'react'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [items, setItems] = useState([])
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('cart')
    if (savedCart) {
      try {
        setItems(JSON.parse(savedCart))
      } catch (e) {
        console.error('Failed to parse cart from localStorage')
      }
    }
    setIsLoading(false)
  }, [])

  // Save cart to localStorage whenever items change
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem('cart', JSON.stringify(items))
    }
  }, [items, isLoading])

  const addItem = (product, quantity = 1) => {
    setItems(prevItems => {
      const existingItem = prevItems.find(item => item._id === product._id || item.id === product.id)

      if (existingItem) {
        return prevItems.map(item =>
          (item._id === product._id || item.id === product.id)
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      }

      return [...prevItems, { ...product, quantity }]
    })
    setIsOpen(true)
  }

  const updateQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      removeItem(itemId)
      return
    }

    setItems(prevItems =>
      prevItems.map(item =>
        (item._id === itemId || item.id === itemId)
          ? { ...item, quantity }
          : item
      )
    )
  }

  const removeItem = (itemId) => {
    setItems(prevItems =>
      prevItems.filter(item => item._id !== itemId && item.id !== itemId)
    )
  }

  const clearCart = () => {
    setItems([])
  }

  const openCart = () => setIsOpen(true)
  const closeCart = () => setIsOpen(false)
  const toggleCart = () => setIsOpen(prev => !prev)

  const totalItems = () => {
    return items.reduce((sum, item) => sum + item.quantity, 0)
  }

  const totalPrice = () => {
    return items.reduce((sum, item) => {
      const price = item.discountedPrice || item.price || item.Price
      return sum + (price * item.quantity)
    }, 0)
  }

  const value = {
    items,
    isOpen,
    isLoading,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    openCart,
    closeCart,
    toggleCart,
    totalItems,
    totalPrice,
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}