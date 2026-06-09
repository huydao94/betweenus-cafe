'use client'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Order, OrderItem } from '@/lib/types'
import { generateId, getTodayKey } from '@/lib/utils'

function daysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().split('T')[0]
}

const SEED_ORDERS: Order[] = [
  {
    id: 's1', date: daysAgo(6), createdAt: daysAgo(6),
    items: [{ name: 'Latte', qty: 12, price: 55000 }, { name: 'Cappuccino', qty: 8, price: 55000 }, { name: 'Croissant', qty: 5, price: 35000 }],
    total: 1275000,
  },
  {
    id: 's2', date: daysAgo(5), createdAt: daysAgo(5),
    items: [{ name: 'Espresso', qty: 10, price: 45000 }, { name: 'Cold Brew', qty: 15, price: 65000 }, { name: 'Matcha Latte', qty: 7, price: 60000 }],
    total: 1845000,
  },
  {
    id: 's3', date: daysAgo(4), createdAt: daysAgo(4),
    items: [{ name: 'Latte', qty: 18, price: 55000 }, { name: 'Oat Latte', qty: 9, price: 65000 }],
    total: 1575000,
  },
  {
    id: 's4', date: daysAgo(3), createdAt: daysAgo(3),
    items: [{ name: 'Cold Brew', qty: 20, price: 65000 }, { name: 'Cappuccino', qty: 12, price: 55000 }],
    total: 1960000,
  },
  {
    id: 's5', date: daysAgo(2), createdAt: daysAgo(2),
    items: [{ name: 'Latte', qty: 22, price: 55000 }, { name: 'Matcha Latte', qty: 10, price: 60000 }, { name: 'Espresso', qty: 8, price: 45000 }],
    total: 2170000,
  },
  {
    id: 's6', date: daysAgo(1), createdAt: daysAgo(1),
    items: [{ name: 'Latte', qty: 25, price: 55000 }, { name: 'Cold Brew', qty: 18, price: 65000 }, { name: 'Croissant', qty: 12, price: 35000 }],
    total: 2915000,
  },
  {
    id: 's7', date: getTodayKey(), createdAt: new Date().toISOString(),
    items: [{ name: 'Latte', qty: 15, price: 55000 }, { name: 'Cappuccino', qty: 10, price: 55000 }, { name: 'Matcha Latte', qty: 8, price: 60000 }],
    total: 2030000,
  },
]

interface OrderStore {
  orders: Order[]
  addOrder: (items: OrderItem[], note?: string) => void
  deleteOrder: (id: string) => void
  getTodayOrders: () => Order[]
  getTodayRevenue: () => number
  getTodayCount: () => number
}

export const useOrderStore = create<OrderStore>()(
  persist(
    (set, get) => ({
      orders: SEED_ORDERS,
      addOrder: (items, note) => {
        const total = items.reduce((sum, item) => sum + item.price * item.qty, 0)
        const order: Order = {
          id: generateId(),
          date: getTodayKey(),
          items,
          total,
          createdAt: new Date().toISOString(),
          note,
        }
        set((state) => ({ orders: [...state.orders, order] }))
      },
      deleteOrder: (id) =>
        set((state) => ({ orders: state.orders.filter((o) => o.id !== id) })),
      getTodayOrders: () => {
        const today = getTodayKey()
        return get().orders.filter((o) => o.date === today)
      },
      getTodayRevenue: () => {
        const today = getTodayKey()
        return get()
          .orders.filter((o) => o.date === today)
          .reduce((sum, o) => sum + o.total, 0)
      },
      getTodayCount: () => {
        const today = getTodayKey()
        return get().orders.filter((o) => o.date === today).length
      },
    }),
    { name: 'between-us-orders' }
  )
)
