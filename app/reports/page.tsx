'use client'
import { useMemo, useState, useEffect } from 'react'
import { useOrderStore } from '@/lib/store/useOrderStore'
import { formatCurrency } from '@/lib/utils'
import { subDays, format } from 'date-fns'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { TrendingUp, ShoppingBag, DollarSign, Star } from 'lucide-react'

export default function ReportsPage() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const { orders } = useOrderStore()
  const [range, setRange] = useState<7 | 30>(7)

  const chartData = useMemo(() => Array.from({ length: range }, (_, i) => {
    const date = subDays(new Date(), range - 1 - i)
    const key = date.toISOString().split('T')[0]
    const dayOrders = orders.filter((o) => o.date === key)
    const revenue = dayOrders.reduce((sum, o) => sum + o.total, 0)
    return { day: format(date, range === 7 ? 'EEE dd/MM' : 'dd/MM'), revenue: Math.round(revenue / 1000), orders: dayOrders.length }
  }), [orders, range])

  const totalRevenue = chartData.reduce((sum, d) => sum + d.revenue * 1000, 0)
  const totalOrders = chartData.reduce((sum, d) => sum + d.orders, 0)
  const avgDaily = chartData.length > 0 ? Math.round(totalRevenue / chartData.length) : 0
  const avgOrderVal = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0

  const topProducts = useMemo(() => {
    const cutoff = subDays(new Date(), range).toISOString().split('T')[0]
    const map: Record<string, { qty: number; revenue: number }> = {}
    orders.filter((o) => o.date >= cutoff).forEach((o) => {
      o.items.forEach((item) => {
        if (!map[item.name]) map[item.name] = { qty: 0, revenue: 0 }
        map[item.name].qty += item.qty
        map[item.name].revenue += item.qty * item.price
      })
    })
    return Object.entries(map).map(([name, d]) => ({ name, ...d }))
      .sort((a, b) => b.revenue - a.revenue).slice(0, 8)
  }, [orders, range])

  const maxRevenue = Math.max(...topProducts.map((p) => p.revenue), 1)

  const PRODUCT_EMOJI: Record<string, string> = {
    Latte: '☕', Cappuccino: '☕', Espresso: '⚡', 'Cold Brew': '🧊',
    'Matcha Latte': '🍵', 'Oat Milk Latte': '🥛', Croissant: '🥐',
  }

  const tooltipStyle = { fontSize: 10, fontFamily: 'Space Mono', border: '2px solid #0D0D0D', borderRadius: 0, boxShadow: '2px 2px 0 #FFD600' }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="font-mono font-bold text-2xl uppercase text-ink-900">Reports</h1>
          <p className="font-mono text-xs text-ink-500 mt-0.5">Phân tích doanh thu và đơn hàng</p>
        </div>
        <div className="flex border-2 border-ink-900" style={{ boxShadow: '2px 2px 0 #0D0D0D' }}>
          {([7, 30] as const).map((r) => (
            <button key={r} onClick={() => setRange(r)}
              className={`px-4 py-2 font-mono text-xs font-bold uppercase transition-colors border-r last:border-r-0 border-ink-900 ${range === r ? 'bg-yellow text-ink-900' : 'bg-white text-ink-500 hover:bg-yellow/20'}`}>
              {r} ngày
            </button>
          ))}
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-4 gap-3 mb-5">
        {[
          { label: 'Tổng doanh thu', value: formatCurrency(totalRevenue), icon: DollarSign, bg: 'bg-yellow' },
          { label: 'Tổng order', value: totalOrders.toString(), icon: ShoppingBag, bg: 'bg-ink-900' },
          { label: 'TB mỗi ngày', value: formatCurrency(avgDaily), icon: TrendingUp, bg: 'bg-white' },
          { label: 'TB / order', value: formatCurrency(avgOrderVal), icon: Star, bg: 'bg-white' },
        ].map(({ label, value, icon: Icon, bg }) => (
          <div key={label} className={`${bg} border-2 border-ink-900 px-4 py-4`} style={{ boxShadow: '3px 3px 0 #0D0D0D' }}>
            <div className="flex items-center justify-between mb-2">
              <span className={`font-mono text-xs uppercase tracking-widest ${bg === 'bg-ink-900' ? 'text-white/60' : 'text-ink-500'}`}>{label}</span>
              <Icon size={13} className={bg === 'bg-ink-900' ? 'text-yellow' : 'text-ink-400'} />
            </div>
            <p className={`font-mono font-bold text-xl ${bg === 'bg-ink-900' ? 'text-white' : 'text-ink-900'}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-white border-2 border-ink-900 p-5" style={{ boxShadow: '3px 3px 0 #0D0D0D' }}>
          <h2 className="font-mono font-bold text-xs uppercase tracking-widest text-ink-900 mb-4">Doanh thu (nghìn VND)</h2>
          {mounted ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FFD600" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#FFD600" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#666', fontFamily: 'Space Mono' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 9, fill: '#666', fontFamily: 'Space Mono' }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v: number) => [`${v}k VND`, 'Doanh thu']} contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="revenue" stroke="#0D0D0D" strokeWidth={2} fill="url(#rev)" dot={{ fill: '#FFD600', stroke: '#0D0D0D', strokeWidth: 2, r: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : <div className="h-[200px] bg-ink-50 animate-pulse" />}
        </div>

        <div className="bg-ink-900 border-2 border-ink-900 p-5" style={{ boxShadow: '3px 3px 0 #FFD600' }}>
          <h2 className="font-mono font-bold text-xs uppercase tracking-widest text-white mb-4">Số order mỗi ngày</h2>
          {mounted ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData} barSize={18}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
                <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#ffffff80', fontFamily: 'Space Mono' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 9, fill: '#ffffff80', fontFamily: 'Space Mono' }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v: number) => [v, 'Orders']} contentStyle={tooltipStyle} />
                <Bar dataKey="orders" fill="#FFD600" stroke="#FFD600" radius={0} />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="h-[200px] bg-white/10 animate-pulse" />}
        </div>
      </div>

      {/* Top products */}
      <div className="bg-white border-2 border-ink-900 p-5" style={{ boxShadow: '3px 3px 0 #0D0D0D' }}>
        <h2 className="font-mono font-bold text-xs uppercase tracking-widest text-ink-900 mb-5">Top sản phẩm ({range} ngày)</h2>
        {topProducts.length === 0 ? (
          <p className="font-mono text-sm text-ink-400 text-center py-8 uppercase">Chưa có dữ liệu</p>
        ) : (
          <div className="space-y-4">
            {topProducts.map((product, idx) => (
              <div key={product.name} className="flex items-center gap-4">
                <span className="font-mono text-xs font-bold text-ink-400 w-6">#{idx + 1}</span>
                <div className="w-8 h-8 border-2 border-ink-900 flex items-center justify-center bg-yellow text-lg flex-shrink-0">
                  {PRODUCT_EMOJI[product.name] || '☕'}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-sm font-bold uppercase text-ink-900">{product.name}</span>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-ink-400">{product.qty} sold</span>
                      <span className="font-mono text-sm font-bold text-ink-900">{formatCurrency(product.revenue)}</span>
                    </div>
                  </div>
                  <div className="w-full bg-ink-100 h-2 border border-ink-200">
                    <div className="bg-yellow h-full border-r border-ink-900 transition-all"
                      style={{ width: `${(product.revenue / maxRevenue) * 100}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
