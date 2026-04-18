import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { cartAPI } from '@/lib/api'

const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      isLoading: false,
      _isAddingItem: false,
      
      // Actions
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set({ isOpen: !get().isOpen }),
      
      setItems: (items) => set({ items }),

      fetchCart: async () => {
        try {
          set({ isLoading: true })
          const response = await cartAPI.getCart()
          // Robustly extract the data object regardless of wrapping
          const backendCart = response?.data?.data || response?.data || response;
          
          if (backendCart && backendCart.items) {
            const mappedItems = backendCart.items.map(item => ({
              _id: item.productId,
              cartItemId: item.id,
              name: item.productName,
              image: item.productImageUrl,
              price: item.productPrice,
              quantity: item.quantity,
              totalPrice: item.totalPrice
            }))
            set({ items: mappedItems })
          }
        } catch (error) {
          console.error('Failed to fetch cart:', error)
          // On error, we keep the local items (guest mode)
        } finally {
          set({ isLoading: false })
        }
      },

      syncCart: async () => {
        const localItems = get().items
        if (localItems.length === 0) {
          await get().fetchCart()
          return
        }

        try {
          set({ isLoading: true })
          // Clear backend cart first to prevent quantity doubling
          await cartAPI.clearCart()
          // Then re-add all local items with correct quantities
          for (const item of localItems) {
            try {
              await cartAPI.addItem(item._id, item.quantity)
            } catch (err) {
              console.warn(`Skipping stale/deleted product from local cart: ${item.name || item._id}`);
            }
          }
          // Fetch the final merged cart from backend
          await get().fetchCart()
        } catch (error) {
          console.error('Failed to sync cart:', error)
          await get().fetchCart()
        } finally {
          set({ isLoading: false })
        }
      },

      addItem: async (product, quantity = 1, isAuthenticated = false) => {
        // Guard against duplicate rapid clicks
        if (get()._isAddingItem) return
        set({ _isAddingItem: true })

        const items = get().items
        const existingItem = items.find(item => item._id === product._id)
        
        if (isAuthenticated) {
          try {
            await cartAPI.addItem(product._id, quantity)
            await get().fetchCart() // Refresh from backend to get correct IDs/totals
            set({ isOpen: true, _isAddingItem: false })
            return
          } catch (error) {
            console.error('Failed to add to backend cart:', error)
            set({ _isAddingItem: false })
          }
        }

        // Local state update (Guest or fallback)
        if (existingItem) {
          set({
            items: items.map(item => 
              item._id === product._id 
                ? { ...item, quantity: item.quantity + quantity }
                : item
            )
          })
        } else {
          set({
            items: [...items, { ...product, quantity }]
          })
        }
        set({ isOpen: true, _isAddingItem: false })
      },
      
      updateQuantity: async (itemId, quantity, isAuthenticated = false) => {
        if (quantity <= 0) {
          await get().removeItem(itemId, isAuthenticated)
          return
        }

        if (isAuthenticated) {
          try {
            const item = get().items.find(i => i._id === itemId)
            if (item && item.cartItemId) {
              await cartAPI.updateItem(item.cartItemId, quantity)
              await get().fetchCart()
              return
            }
          } catch (error) {
            console.error('Failed to update backend quantity:', error)
          }
        }

        set({
          items: get().items.map(item =>
            item._id === itemId ? { ...item, quantity } : item
          )
        })
      },
      
      removeItem: async (itemId, isAuthenticated = false) => {
        if (isAuthenticated) {
          try {
            const item = get().items.find(i => i._id === itemId)
            if (item && item.cartItemId) {
              await cartAPI.removeItem(item.cartItemId)
              await get().fetchCart()
              return
            }
          } catch (error) {
            console.error('Failed to remove from backend cart:', error)
          }
        }

        set({
          items: get().items.filter(item => item._id !== itemId)
        })
      },
      
      clearCart: async (isAuthenticated = false) => {
        if (isAuthenticated) {
          try {
            await cartAPI.clearCart()
          } catch (error) {
            console.error('Failed to clear backend cart:', error)
          }
        }
        set({ items: [] })
      },
      
      // Selectors
      totalItems: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0)
      },
      
      totalPrice: () => {
        return get().items.reduce((sum, item) => {
          const price = item.discountedPrice || item.price
          return sum + (price * item.quantity)
        }, 0)
      },
    }),
    {
      name: 'cart-storage',
      // Only persist basic info to avoid stale data
      partialize: (state) => ({ items: state.items }),
    }
  )
)

export default useCartStore
