'use client'
import { useMemo, useState, useEffect } from 'react'
import { useOrderStore } from '@/lib/store/useOrderStore'
import { formatCurrency } from '@/lib/utils'
import { subDays, format } from 'date-fns'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { TrendingUp, ShoppingBag, DollarSign, Star } from 'lucide-react'

export default function ReportsPage() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const { orders } = useOrderStore()
  const [range, setRange] = useState<7 | 30>(7)

  const chartData = useMemo(() => {
    return Array.from({ length: range }, (_, i) => {
      const date = subDays(new Date(), range - 1 - i)
      const key = date.toISOString().split('T')[0]
      const dayOrders = orders.filter((o) => o.date === key)
      const revenue = dayOrders.reduce((sum, o) => sum + o.total, 0)
      return {
        day: format(date, range === 7 ? 'EEE dd/MM' : 'dd/MM'),
        revenue: Math.round(revenue / 1000),
        orders: dayOrders.length,
      }
    })
  }, [orders, range])

  const totalRevenue = chartData.reduce((sum, d) => sum + d.revenue * 1000, 0)
  const totalOrders = chartData.reduce((sum, d) => sum + d.orders, 0)
  const avgDaily = chartData.length > 0 ? Math.round(totalRevenue / chartData.length) : 0
  const avgOrderVal = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0

  const topProducts = useMemo(() => {
    const cutoff = subDays(new Date(), range).toISOString().split('T')[0]
    const productMap: Record<string, { qty: number; revenue: number }> = {}
    orders
      .filter((o) => o.date >= cutoff)
      .forEach((o) => {
        o.items.forEach((item) => {
          if (!productMap[item.name]) productMap[item.name] = { qty: 0, revenue: 0 }
          productMap[item.name].qty += item.qty
          productMap[item.name].revenue += item.qty * item.price
        })
      })
    return Object.entries(productMap)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8)
  }, [orders, range])

  const maxRevenue = Math.max(...topProducts.map((p) => p.revenue), 1)

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Reports</h1>
          <p className="text-gray-500 text-sm mt-0.5">Phân tích doanh thu và đơn hàng</p>
        </div>
        <div className="flex gap-1 bg-white border border-gray-200 rounded-lg p-1">
          {([7, 30] as const).map((r) => (
            <button key={r} onClick={() => setRange(r)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${range === r ? 'bg-primary-500 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
              {r} ngày
            </button>
          ))}
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Tổng doanh thu', value: formatCurrency(totalRevenue), icon: DollarSign },
          { label: 'Tổng order', value: totalOrders.toString(), icon: ShoppingBag },
          { label: 'TB mỗi ngày', value: formatCurrency(avgDaily), icon: TrendingUp },
          { label: 'TB / order', value: formatCurrency(avgOrderVal), icon: Star },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 px-5 py-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-500">{label}</span>
              <div className="w-7 h-7 bg-primary-50 rounded-lg flex items-center justify-center">
                <Icon size={13} className="text-primary-500" />
              </div>
            </div>
            <div className="text-xl font-bold text-gray-900">{value}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* Revenue chart */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Doanh thu (nghìn VND)</h2>
          {mounted ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3d7a5e" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#3d7a5e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(value: number) => [`${value}k VND`, 'Doanh thu']}
                  contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #e5e7eb' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#3d7a5e" strokeWidth={2} fill="url(#revenueGradient)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[200px] bg-gray-50 rounded animate-pulse" />
          )}
        </div>

        {/* Orders chart */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Số order mỗi ngày</h2>
          {mounted ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData} barSize={20}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(value: number) => [value, 'Orders']}
                  contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #e5e7eb' }}
                />
                <Bar dataKey="orders" fill="#3d7a5e" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[200px] bg-gray-50 rounded animate-pulse" />
          )}
        </div>
      </div>

      {/* Top products */}
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Top sản phẩm bán chạy ({range} ngày)</h2>
        {topProducts.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">Chưa có dữ liệu</p>
        ) : (
          <div className="space-y-3">
            {topProducts.map((product, idx) => (
              <div key={product.name} className="flex items-center gap-4">
                <span className="w-6 text-xs font-bold text-gray-400">#{idx + 1}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-800">{product.name}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-400">{product.qty} sold</span>
                      <span className="text-sm font-semibold text-gray-900">{formatCurrency(product.revenue)}</span>
                    </div>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5">
                    <div
                      className="bg-primary-500 h-1.5 rounded-full"
                      style={{ width: `${(product.revenue / maxRevenue) * 100}%` }}
                    />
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
