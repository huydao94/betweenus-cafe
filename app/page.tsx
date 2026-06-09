'use client'
import { useMemo, useEffect, useState } from 'react'
import { format } from 'date-fns'
import { TrendingUp, ShoppingBag, DollarSign, Users, ArrowRight, AlertTriangle } from 'lucide-react'
import Link from 'next/link'
import { useOrderStore } from '@/lib/store/useOrderStore'
import { useInventoryStore } from '@/lib/store/useInventoryStore'
import { useTaskStore } from '@/lib/store/useTaskStore'
import { formatCurrency, getTodayKey } from '@/lib/utils'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { format as fmtDate, subDays } from 'date-fns'

export default function Dashboard() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const { orders } = useOrderStore()
  const { items } = useInventoryStore()
  const { tasks, toggleComplete } = useTaskStore()

  const today = getTodayKey()
  const todayOrders = orders.filter((o) => o.date === today)
  const todayRevenue = todayOrders.reduce((sum, o) => sum + o.total, 0)

  const yesterdayKey = subDays(new Date(), 1).toISOString().split('T')[0]
  const yesterdayOrders = orders.filter((o) => o.date === yesterdayKey)
  const yesterdayRevenue = yesterdayOrders.reduce((sum, o) => sum + o.total, 0)

  const revenueChange = yesterdayRevenue > 0
    ? (((todayRevenue - yesterdayRevenue) / yesterdayRevenue) * 100).toFixed(1)
    : null

  const avgOrderValue = todayOrders.length > 0
    ? Math.round(todayRevenue / todayOrders.length)
    : 0

  const todayTasks = tasks.filter((t) => t.date === today)
  const completedTasks = todayTasks.filter((t) => t.completed).length

  const lowStockItems = items.filter((item) => item.quantity <= item.threshold)

  const chartData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i)
      const key = date.toISOString().split('T')[0]
      const dayOrders = orders.filter((o) => o.date === key)
      const revenue = dayOrders.reduce((sum, o) => sum + o.total, 0)
      return {
        day: fmtDate(date, 'dd/MM'),
        revenue: Math.round(revenue / 1000),
      }
    })
  }, [orders])

  const greeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 18) return 'Good afternoon'
    return 'Good evening'
  }

  const statCards = [
    {
      label: 'Doanh thu hôm nay',
      value: formatCurrency(todayRevenue),
      sub: revenueChange ? `${Number(revenueChange) > 0 ? '+' : ''}${revenueChange}% so với hôm qua` : 'Chưa có dữ liệu hôm qua',
      icon: DollarSign,
      positive: Number(revenueChange) > 0,
    },
    {
      label: 'Số order',
      value: todayOrders.length.toString(),
      sub: `${yesterdayOrders.length} order hôm qua`,
      icon: ShoppingBag,
      positive: todayOrders.length >= yesterdayOrders.length,
    },
    {
      label: 'Giá trị order TB',
      value: formatCurrency(avgOrderValue),
      sub: 'Trung bình mỗi order',
      icon: TrendingUp,
      positive: true,
    },
    {
      label: 'Tasks hôm nay',
      value: `${completedTasks}/${todayTasks.length}`,
      sub: 'Đã hoàn thành',
      icon: Users,
      positive: completedTasks === todayTasks.length,
    },
  ]

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            {greeting()}, Olivia 👋
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {format(new Date(), "EEEE, dd MMMM yyyy")}
          </p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {statCards.map(({ label, value, sub, icon: Icon, positive }) => (
          <div key={label} className="bg-white rounded-xl p-5 border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</span>
              <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center">
                <Icon size={15} className="text-primary-500" />
              </div>
            </div>
            <div className="text-xl font-bold text-gray-900 mb-1">{value}</div>
            <div className={`text-xs ${positive ? 'text-primary-600' : 'text-red-500'}`}>{sub}</div>
          </div>
        ))}
      </div>

      {/* Bottom grid */}
      <div className="grid grid-cols-3 gap-4">
        {/* Today's Tasks */}
        <div className="bg-white rounded-xl p-5 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 text-sm">Today&apos;s Tasks</h2>
            <span className="text-xs text-gray-400">{completedTasks}/{todayTasks.length} done</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-1.5 mb-4">
            <div
              className="bg-primary-500 h-1.5 rounded-full transition-all"
              style={{ width: todayTasks.length ? `${(completedTasks / todayTasks.length) * 100}%` : '0%' }}
            />
          </div>
          <div className="space-y-2">
            {todayTasks.slice(0, 6).map((task) => (
              <div
                key={task.id}
                className="flex items-center gap-3 cursor-pointer group"
                onClick={() => toggleComplete(task.id)}
              >
                <div className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-colors ${task.completed ? 'bg-primary-500 border-primary-500' : 'border-gray-300 group-hover:border-primary-400'}`}>
                  {task.completed && (
                    <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                      <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                <span className={`text-xs flex-1 ${task.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                  {task.title}
                </span>
                <span className="text-xs text-gray-400">{task.time}</span>
              </div>
            ))}
          </div>
          <Link href="/tasks" className="flex items-center gap-1 text-xs text-primary-600 font-medium mt-4 hover:underline">
            View all tasks <ArrowRight size={12} />
          </Link>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white rounded-xl p-5 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 text-sm">Low Stock Alerts</h2>
            {lowStockItems.length > 0 && (
              <AlertTriangle size={14} className="text-amber-500" />
            )}
          </div>
          {lowStockItems.length === 0 ? (
            <div className="text-xs text-gray-400 text-center py-6">
              Tất cả nguyên liệu đủ hàng ✓
            </div>
          ) : (
            <div className="space-y-3">
              {lowStockItems.slice(0, 5).map((item) => (
                <div key={item.id} className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-gray-800">{item.name}</div>
                    <div className="text-xs text-gray-400">{item.quantity} {item.unit} left</div>
                  </div>
                  <span className="text-xs font-medium bg-red-50 text-red-500 px-2 py-0.5 rounded-full">Low</span>
                </div>
              ))}
            </div>
          )}
          <Link href="/inventory" className="flex items-center gap-1 text-xs text-primary-600 font-medium mt-4 hover:underline">
            View inventory <ArrowRight size={12} />
          </Link>
        </div>

        {/* Sales Summary */}
        <div className="bg-white rounded-xl p-5 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 text-sm">Sales Summary</h2>
            <span className="text-xs text-gray-400">7 ngày gần nhất</span>
          </div>
          <div className="text-xl font-bold text-gray-900 mb-4">
            {formatCurrency(todayRevenue)}
          </div>
          {mounted ? (
            <ResponsiveContainer width="100%" height={100}>
              <BarChart data={chartData} barSize={18}>
                <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip
                  formatter={(value: number) => [`${value}k VND`, 'Revenue']}
                  contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #e5e7eb' }}
                />
                <Bar dataKey="revenue" fill="#3d7a5e" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[100px] bg-gray-50 rounded animate-pulse" />
          )}
          <Link href="/reports" className="flex items-center gap-1 text-xs text-primary-600 font-medium mt-2 hover:underline">
            View full report <ArrowRight size={12} />
          </Link>
        </div>
      </div>
    </div>
  )
}
