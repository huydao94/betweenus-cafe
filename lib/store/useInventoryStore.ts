'use client'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { InventoryItem } from '@/lib/types'
import { generateId } from '@/lib/utils'

const SEED_ITEMS: InventoryItem[] = [
  { id: '1', name: 'Espresso Beans', quantity: 1.1, unit: 'kg', threshold: 2, category: 'Coffee' },
  { id: '2', name: 'Oat Milk', quantity: 1.2, unit: 'L', threshold: 3, category: 'Milk' },
  { id: '3', name: 'Whole Milk', quantity: 3.5, unit: 'L', threshold: 2, category: 'Milk' },
  { id: '4', name: 'Caramel Syrup', quantity: 0.5, unit: 'L', threshold: 1, category: 'Syrup' },
  { id: '5', name: 'Vanilla Syrup', quantity: 2.3, unit: 'L', threshold: 1, category: 'Syrup' },
  { id: '6', name: 'Paper Cups 12oz', quantity: 2, unit: 'packs', threshold: 3, category: 'Supplies' },
  { id: '7', name: 'Lids 12oz', quantity: 4, unit: 'packs', threshold: 3, category: 'Supplies' },
  { id: '8', name: 'Croissants', quantity: 6, unit: 'pcs', threshold: 10, category: 'Food' },
  { id: '9', name: 'Matcha Powder', quantity: 0.8, unit: 'kg', threshold: 0.5, category: 'Tea' },
  { id: '10', name: 'Chocolate Syrup', quantity: 1.5, unit: 'L', threshold: 1, category: 'Syrup' },
]

interface InventoryStore {
  items: InventoryItem[]
  addItem: (item: Omit<InventoryItem, 'id'>) => void
  updateItem: (id: string, updates: Partial<InventoryItem>) => void
  deleteItem: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
}

export const useInventoryStore = create<InventoryStore>()(
  persist(
    (set) => ({
      items: SEED_ITEMS,
      addItem: (item) =>
        set((state) => ({
          items: [...state.items, { ...item, id: generateId() }],
        })),
      updateItem: (id, updates) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, ...updates } : item
          ),
        })),
      deleteItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),
      updateQuantity: (id, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, quantity } : item
          ),
        })),
    }),
    { name: 'between-us-inventory' }
  )
)
