'use client'
import { useMemo, useEffect, useState } from 'react'
import { ArrowRight, AlertTriangle, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import { useOrderStore } from '@/lib/store/useOrderStore'
import { useInventoryStore } from '@/lib/store/useInventoryStore'
import { useTaskStore } from '@/lib/store/useTaskStore'
import { formatCurrency, getTodayKey } from '@/lib/utils'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { subDays, format } from 'date-fns'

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
  const yesterdayRevenue = orders.filter((o) => o.date === yesterdayKey).reduce((sum, o) => sum + o.total, 0)
  const revenueChange = yesterdayRevenue > 0
    ? (((todayRevenue - yesterdayRevenue) / yesterdayRevenue) * 100).toFixed(1)
    : null

  const avgOrderValue = todayOrders.length > 0 ? Math.round(todayRevenue / todayOrders.length) : 0
  const todayTasks = tasks.filter((t) => t.date === today)
  const completedTasks = todayTasks.filter((t) => t.completed).length
  const lowStockItems = items.filter((item) => item.quantity <= item.threshold)

  const chartData = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i)
    const key = date.toISOString().split('T')[0]
    const rev = orders.filter((o) => o.date === key).reduce((s, o) => s + o.total, 0)
    return { day: format(date, 'dd/MM'), revenue: Math.round(rev / 1000) }
  }), [orders])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="p-6">

      {/* Hero banner */}
      <div className="bg-ink-900 border-2 border-ink-900 mb-4 p-8 relative overflow-hidden" style={{ boxShadow: '4px 4px 0px #FFD600' }}>
        {/* Pixel equalizer bars */}
        <div className="absolute bottom-0 left-0 right-0 flex items-end gap-0.5 px-2 opacity-30 pointer-events-none">
          {[40,60,80,55,90,70,45,85,65,75,50,95,60,70,80,55,40,70,85,60,75,50,90,65,80,55,70,45,85,60].map((h, i) => (
            <div key={i} className="flex-1 bg-yellow" style={{ height: `${h}px` }} />
          ))}
        </div>

        <div className="relative z-10">
          <p className="font-mono text-yellow text-xs uppercase tracking-widest mb-1">{format(new Date(), 'EEEE, dd MMMM yyyy')}</p>
          <h1 className="font-mono font-bold text-white text-4xl uppercase tracking-tight leading-none">
            {greeting},<br />Olivia 👋
          </h1>
          <p className="font-mono text-white/50 text-xs mt-3 uppercase tracking-widest">Here&apos;s what&apos;s happening today</p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-4 gap-3 mb-4">
        {[
          { label: 'Doanh thu', value: formatCurrency(todayRevenue), sub: revenueChange ? `${Number(revenueChange) > 0 ? '+' : ''}${revenueChange}% vs hôm qua` : '—', bg: 'bg-yellow', text: 'text-ink-900' },
          { label: 'Số Order', value: todayOrders.length.toString(), sub: 'Hôm nay', bg: 'bg-ink-900', text: 'text-white' },
          { label: 'Giá trị TB', value: formatCurrency(avgOrderValue), sub: 'Mỗi order', bg: 'bg-white', text: 'text-ink-900' },
          { label: 'Tasks', value: `${completedTasks}/${todayTasks.length}`, sub: 'Hoàn thành', bg: 'bg-white', text: 'text-ink-900' },
        ].map(({ label, value, sub, bg, text }) => (
          <div key={label} className={`${bg} border-2 border-ink-900 p-4`} style={{ boxShadow: '3px 3px 0 #0D0D0D' }}>
            <p className={`font-mono text-xs uppercase tracking-widest mb-2 ${text} opacity-60`}>{label}</p>
            <p className={`font-mono font-bold text-xl leading-tight ${text}`}>{value}</p>
            <p className={`font-mono text-xs mt-1 ${text} opacity-60`}>{sub}</p>
          </div>
        ))}
      </div>

      {/* Bottom grid */}
      <div className="grid grid-cols-3 gap-3">

        {/* Today's Tasks */}
        <div className="bg-white border-2 border-ink-900 p-5" style={{ boxShadow: '3px 3px 0 #0D0D0D' }}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-mono font-bold text-xs uppercase tracking-widest text-ink-900">Today&apos;s Tasks</h2>
            <span className="font-mono text-xs text-ink-500">{completedTasks}/{todayTasks.length}</span>
          </div>
          <div className="w-full bg-ink-100 h-2 mb-4 border border-ink-900">
            <div className="bg-yellow h-full transition-all" style={{ width: todayTasks.length ? `${(completedTasks / todayTasks.length) * 100}%` : '0%' }} />
          </div>
          <div className="space-y-2">
            {todayTasks.slice(0, 6).map((task) => (
              <div key={task.id} className="flex items-center gap-2.5 cursor-pointer group" onClick={() => toggleComplete(task.id)}>
                <div className={`w-4 h-4 border-2 border-ink-900 flex items-center justify-center flex-shrink-0 transition-colors ${task.completed ? 'bg-yellow' : 'group-hover:bg-yellow/30'}`}>
                  {task.completed && <span className="text-ink-900 text-xs font-bold">✓</span>}
                </div>
                <span className={`font-mono text-xs flex-1 ${task.completed ? 'line-through text-ink-200' : 'text-ink-900'}`}>{task.title}</span>
                <span className="font-mono text-xs text-ink-200">{task.time}</span>
              </div>
            ))}
          </div>
          <Link href="/tasks" className="flex items-center gap-1 font-mono text-xs font-bold uppercase tracking-widest text-ink-900 mt-4 hover:text-yellow transition-colors">
            View all <ArrowRight size={11} />
          </Link>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-ink-900 border-2 border-ink-900 p-5" style={{ boxShadow: '3px 3px 0 #FFD600' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-mono font-bold text-xs uppercase tracking-widest text-white">Low Stock</h2>
            {lowStockItems.length > 0 && <AlertTriangle size={14} className="text-yellow" />}
          </div>
          {lowStockItems.length === 0 ? (
            <p className="font-mono text-xs text-white/40 text-center py-6">All good ✓</p>
          ) : (
            <div className="space-y-3">
              {lowStockItems.slice(0, 5).map((item) => (
                <div key={item.id} className="flex items-center justify-between border-b border-white/10 pb-2 last:border-0">
                  <div>
                    <p className="font-mono text-xs font-bold text-white">{item.name}</p>
                    <p className="font-mono text-xs text-white/40">{item.quantity} {item.unit} left</p>
                  </div>
                  <span className="font-mono text-xs font-bold bg-yellow text-ink-900 px-2 py-0.5">LOW</span>
                </div>
              ))}
            </div>
          )}
          <Link href="/inventory" className="flex items-center gap-1 font-mono text-xs font-bold uppercase tracking-widest text-yellow mt-4 hover:opacity-70 transition-opacity">
            View all <ArrowRight size={11} />
          </Link>
        </div>

        {/* Sales Chart */}
        <div className="bg-white border-2 border-ink-900 p-5" style={{ boxShadow: '3px 3px 0 #0D0D0D' }}>
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-mono font-bold text-xs uppercase tracking-widest text-ink-900">Sales Summary</h2>
            <TrendingUp size={13} className="text-ink-500" />
          </div>
          <p className="font-mono font-bold text-xl text-ink-900 mb-3">{formatCurrency(todayRevenue)}</p>
          {mounted ? (
            <ResponsiveContainer width="100%" height={110}>
              <BarChart data={chartData} barSize={16}>
                <XAxis dataKey="day" tick={{ fontSize: 8, fill: '#666', fontFamily: 'Space Mono' }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip
                  formatter={(v: number) => [`${v}k VND`, 'Revenue']}
                  contentStyle={{ fontSize: 10, fontFamily: 'Space Mono', border: '2px solid #0D0D0D', borderRadius: 0 }}
                />
                <Bar dataKey="revenue" fill="#FFD600" stroke="#0D0D0D" strokeWidth={1} radius={0} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[110px] bg-ink-100 animate-pulse" />
          )}
          <Link href="/reports" className="flex items-center gap-1 font-mono text-xs font-bold uppercase tracking-widest text-ink-900 mt-2 hover:text-yellow transition-colors">
            Full report <ArrowRight size={11} />
          </Link>
        </div>
      </div>
    </div>
  )
}
