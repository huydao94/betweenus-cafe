'use client'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Task } from '@/lib/types'
import { generateId, getTodayKey } from '@/lib/utils'

const today = getTodayKey()

const SEED_TASKS: Task[] = [
  { id: 't1', title: 'Unlock doors & disarm alarm', assignee: 'Olivia Smith', time: '5:50 AM', group: 'Opening', completed: true, date: today },
  { id: 't2', title: 'Check equipment', assignee: 'Jamie Lee', time: '6:00 AM', group: 'Opening', completed: true, date: today },
  { id: 't3', title: 'Coffee bean grind test', assignee: 'Jamie Lee', time: '6:10 AM', group: 'Opening', completed: true, date: today },
  { id: 't4', title: 'Fill water tanks', assignee: 'Alex Rivera', time: '6:15 AM', group: 'Opening', completed: true, date: today },
  { id: 't5', title: 'Check milk temps', assignee: 'Taylor Kim', time: '6:20 AM', group: 'Opening', completed: false, date: today },
  { id: 't6', title: 'Set pastry case', assignee: 'Jordan Patel', time: '6:30 AM', group: 'Opening', completed: false, date: today },
  { id: 't7', title: 'Brew Station Prep', assignee: 'Jamie Lee', time: '6:15 AM', group: 'Brewing', completed: true, date: today },
  { id: 't8', title: 'Restroom Cleaning', assignee: 'Alex Rivera', time: '8:00 AM', group: 'Cleaning', completed: false, date: today },
  { id: 't9', title: 'Pastry Case Setup', assignee: 'Taylor Kim', time: '7:00 AM', group: 'Brewing', completed: true, date: today },
  { id: 't10', title: 'Floor Sweep & Mop', assignee: 'Jordan Patel', time: '8:30 AM', group: 'Cleaning', completed: false, date: today },
  { id: 't11', title: 'Count daily register', assignee: 'Olivia Smith', time: '5:00 PM', group: 'Closing', completed: false, date: today },
  { id: 't12', title: 'Clean espresso machines', assignee: 'Jamie Lee', time: '5:15 PM', group: 'Closing', completed: false, date: today },
  { id: 't13', title: 'Restock inventory', assignee: 'Alex Rivera', time: '5:30 PM', group: 'Closing', completed: false, date: today },
  { id: 't14', title: 'Lock up & set alarm', assignee: 'Olivia Smith', time: '6:00 PM', group: 'Closing', completed: false, date: today },
]

interface TaskStore {
  tasks: Task[]
  toggleComplete: (id: string) => void
  addTask: (task: Omit<Task, 'id' | 'date' | 'completed'>) => void
  deleteTask: (id: string) => void
  resetForDay: () => void
  getTodayTasks: () => Task[]
}

export const useTaskStore = create<TaskStore>()(
  persist(
    (set, get) => ({
      tasks: SEED_TASKS,
      toggleComplete: (id) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, completed: !t.completed } : t
          ),
        })),
      addTask: (task) =>
        set((state) => ({
          tasks: [
            ...state.tasks,
            { ...task, id: generateId(), date: getTodayKey(), completed: false },
          ],
        })),
      deleteTask: (id) =>
        set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),
      resetForDay: () =>
        set((state) => ({
          tasks: state.tasks.map((t) => ({ ...t, completed: false, date: getTodayKey() })),
        })),
      getTodayTasks: () => {
        const today = getTodayKey()
        return get().tasks.filter((t) => t.date === today)
      },
    }),
    { name: 'between-us-tasks' }
  )
)
