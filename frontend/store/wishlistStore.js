import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useWishlistStore = create(
  persist(
    (set, get) => ({
      items: [],
      
      toggleItem: (product) => {
        const currentItems = get().items;
        const exists = currentItems.some(item => item._id === product._id);
        
        if (exists) {
          set({ items: currentItems.filter(item => item._id !== product._id) });
        } else {
          set({ items: [...currentItems, product] });
        }
      },
      
      removeItem: (productId) => {
        set({ items: get().items.filter(item => item._id !== productId) });
      },
      
      clearWishlist: () => set({ items: [] }),
      
      isInWishlist: (productId) => {
        return get().items.some(item => item._id === productId);
      }
    }),
    {
      name: 'wishlist-storage', // saves to local storage
    }
  )
)

export default useWishlistStore
