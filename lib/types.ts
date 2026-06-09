export interface OrderItem {
  name: string
  qty: number
  price: number
}

export interface Order {
  id: string
  date: string
  items: OrderItem[]
  total: number
  createdAt: string
  note?: string
}

export interface InventoryItem {
  id: string
  name: string
  quantity: number
  unit: 'kg' | 'L' | 'pcs' | 'packs' | 'g' | 'ml'
  threshold: number
  category: string
}

export interface RecipeIngredient {
  name: string
  amount: string
}

export interface Recipe {
  id: string
  name: string
  description: string
  category: string
  sizes: string[]
  ingredients: RecipeIngredient[]
  steps: string[]
  price?: number
  emoji?: string
  color?: string
}

export interface Task {
  id: string
  title: string
  assignee: string
  time: string
  group: string
  completed: boolean
  date: string
}
