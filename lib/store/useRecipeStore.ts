'use client'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Recipe } from '@/lib/types'
import { generateId } from '@/lib/utils'

const SEED_RECIPES: Recipe[] = [
  {
    id: 'r1',
    name: 'Latte',
    description: 'Classic espresso and steamed milk.',
    category: 'Hot Coffee',
    sizes: ['8oz', '12oz', '16oz'],
    price: 55000,
    emoji: '☕',
    color: '#FFD600',
    ingredients: [
      { name: 'Espresso', amount: '2 shots (60ml)' },
      { name: 'Steamed Milk', amount: '10 oz (300ml)' },
      { name: 'Milk Foam', amount: '0.5 oz (15ml)' },
    ],
    steps: [
      'Pull 2 shots of espresso.',
      'Steam milk to 150°F.',
      'Pour steamed milk into cup.',
      'Top with a light layer of foam.',
      'Serve and enjoy!',
    ],
  },
  {
    id: 'r2',
    name: 'Cappuccino',
    description: 'Equal parts espresso, steamed milk, and foam.',
    category: 'Hot Coffee',
    sizes: ['6oz', '8oz'],
    price: 55000,
    emoji: '☕',
    color: '#E63329',
    ingredients: [
      { name: 'Espresso', amount: '2 shots (60ml)' },
      { name: 'Steamed Milk', amount: '2 oz (60ml)' },
      { name: 'Milk Foam', amount: '2 oz (60ml)' },
    ],
    steps: [
      'Pull 2 shots of espresso.',
      'Steam milk to 155°F.',
      'Pour equal parts milk and foam.',
      'Optionally dust with cocoa powder.',
    ],
  },
  {
    id: 'r3',
    name: 'Cold Brew',
    description: 'Smooth and rich cold brew coffee.',
    category: 'Cold Coffee',
    sizes: ['12oz', '16oz'],
    price: 65000,
    emoji: '🧊',
    color: '#0D0D0D',
    ingredients: [
      { name: 'Coarse Ground Coffee', amount: '100g' },
      { name: 'Cold Water', amount: '700ml' },
      { name: 'Ice', amount: 'as needed' },
    ],
    steps: [
      'Combine coarse ground coffee and cold water.',
      'Steep in refrigerator for 12-24 hours.',
      'Strain through fine mesh or cheesecloth.',
      'Serve over ice.',
    ],
  },
  {
    id: 'r4',
    name: 'Matcha Latte',
    description: 'Japanese matcha with steamed milk.',
    category: 'Tea',
    sizes: ['8oz', '12oz', '16oz'],
    price: 60000,
    emoji: '🍵',
    color: '#4CAF50',
    ingredients: [
      { name: 'Matcha Powder', amount: '2 tsp (6g)' },
      { name: 'Hot Water', amount: '2 oz (60ml)' },
      { name: 'Steamed Milk', amount: '8 oz (240ml)' },
      { name: 'Sweetener', amount: 'to taste' },
    ],
    steps: [
      'Sift matcha powder into cup.',
      'Add hot water and whisk until smooth paste.',
      'Steam milk to 150°F.',
      'Pour matcha into cup, then add steamed milk.',
      'Stir gently and serve.',
    ],
  },
  {
    id: 'r5',
    name: 'Espresso',
    description: 'Pure concentrated espresso shot.',
    category: 'Hot Coffee',
    sizes: ['Single', 'Double'],
    price: 45000,
    emoji: '⚡',
    color: '#333333',
    ingredients: [
      { name: 'Ground Espresso', amount: '18g' },
      { name: 'Water', amount: '30ml (single) / 60ml (double)' },
    ],
    steps: [
      'Grind espresso beans to fine grind.',
      'Tamp ground coffee with 30lbs pressure.',
      'Pull shot for 25-30 seconds.',
      'Serve immediately.',
    ],
  },
  {
    id: 'r6',
    name: 'Oat Milk Latte',
    description: 'Silky latte with creamy oat milk.',
    category: 'Hot Coffee',
    sizes: ['8oz', '12oz', '16oz'],
    price: 65000,
    emoji: '🥛',
    color: '#F5A623',
    ingredients: [
      { name: 'Espresso', amount: '2 shots (60ml)' },
      { name: 'Oat Milk', amount: '10 oz (300ml)' },
    ],
    steps: [
      'Pull 2 shots of espresso.',
      'Steam oat milk to 140°F (lower than dairy).',
      'Pour oat milk gently over espresso.',
      'Serve immediately.',
    ],
  },
]

interface RecipeStore {
  recipes: Recipe[]
  addRecipe: (recipe: Omit<Recipe, 'id'>) => void
  updateRecipe: (id: string, updates: Partial<Recipe>) => void
  deleteRecipe: (id: string) => void
}

export const useRecipeStore = create<RecipeStore>()(
  persist(
    (set) => ({
      recipes: SEED_RECIPES,
      addRecipe: (recipe) =>
        set((state) => ({
          recipes: [...state.recipes, { ...recipe, id: generateId() }],
        })),
      updateRecipe: (id, updates) =>
        set((state) => ({
          recipes: state.recipes.map((r) => r.id === id ? { ...r, ...updates } : r),
        })),
      deleteRecipe: (id) =>
        set((state) => ({
          recipes: state.recipes.filter((r) => r.id !== id),
        })),
    }),
    { name: 'between-us-recipes' }
  )
)
