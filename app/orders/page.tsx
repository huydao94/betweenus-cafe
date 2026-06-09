'use client'
import { useState } from 'react'
import { Plus, Trash2, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { useOrderStore } from '@/lib/store/useOrderStore'
import { OrderItem } from '@/lib/types'
import { formatCurrency, getTodayKey } from '@/lib/utils'
import { format, subDays, addDays } from 'date-fns'

const MENU_ITEMS = [
  { name: 'Latte', price: 55000 },
  { name: 'Cappuccino', price: 55000 },
  { name: 'Espresso', price: 45000 },
  { name: 'Cold Brew', price: 65000 },
  { name: 'Matcha Latte', price: 60000 },
  { name: 'Oat Milk Latte', price: 65000 },
  { name: 'Croissant', price: 35000 },
]

export default function OrdersPage() {
  const { orders, addOrder, deleteOrder } = useOrderStore()
  const [showModal, setShowModal] = useState(false)
  const [items, setItems] = useState<OrderItem[]>([])
  const [note, setNote] = useState('')
  const [viewDate, setViewDate] = useState(getTodayKey())

  const viewOrders = orders
    .filter((o) => o.date === viewDate)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const totalRevenue = viewOrders.reduce((sum, o) => sum + o.total, 0)

  const navigateDate = (dir: -1 | 1) => {
    const current = new Date(viewDate)
    const next = dir === -1 ? subDays(current, 1) : addDays(current, 1)
    setViewDate(next.toISOString().split('T')[0])
  }

  const isToday = viewDate === getTodayKey()

  const addItem = (name: string, price: number) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.name === name)
      if (existing) return prev.map((i) => i.name === name ? { ...i, qty: i.qty + 1 } : i)
      return [...prev, { name, qty: 1, price }]
    })
  }

  const removeItem = (name: string) => setItems((prev) => prev.filter((i) => i.name !== name))
  const updateQty = (name: string, qty: number) => {
    if (qty <= 0) { removeItem(name); return }
    setItems((prev) => prev.map((i) => i.name === name ? { ...i, qty } : i))
  }

  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0)

  const handleSubmit = () => {
    if (items.length === 0) return
    addOrder(items, note)
    setItems([])
    setNote('')
    setShowModal(false)
  }

  const openModal = () => { setItems([]); setNote(''); setShowModal(true) }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Orders</h1>
          <p className="text-gray-500 text-sm mt-0.5">Theo dõi đơn hàng mỗi ngày</p>
        </div>
        <button
          onClick={openModal}
          className="flex items-center gap-2 bg-primary-500 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors"
        >
          <Plus size={16} /> New Order
        </button>
      </div>

      {/* Date Navigator */}
      <div className="flex items-center justify-between bg-white rounded-xl border border-gray-100 px-5 py-4 mb-5">
        <button onClick={() => navigateDate(-1)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
          <ChevronLeft size={16} className="text-gray-500" />
        </button>
        <div className="text-center">
          <div className="font-semibold text-gray-900 text-sm">
            {isToday ? 'Hôm nay' : format(new Date(viewDate), 'EEEE')}
          </div>
          <div className="text-xs text-gray-400 mt-0.5">{format(new Date(viewDate), 'dd/MM/yyyy')}</div>
        </div>
        <button
          onClick={() => navigateDate(1)}
          disabled={isToday}
          className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-30"
        >
          <ChevronRight size={16} className="text-gray-500" />
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 mb-5">
        {[
          { label: 'Tổng order', value: viewOrders.length.toString() },
          { label: 'Tổng doanh thu', value: formatCurrency(totalRevenue) },
          { label: 'Trung bình / order', value: viewOrders.length ? formatCurrency(Math.round(totalRevenue / viewOrders.length)) : '—' },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 px-5 py-4">
            <div className="text-xs text-gray-500 mb-1">{label}</div>
            <div className="text-xl font-bold text-gray-900">{value}</div>
          </div>
        ))}
      </div>

      {/* Orders list */}
      <div className="space-y-3">
        {viewOrders.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 py-16 text-center text-gray-400 text-sm">
            Chưa có order nào ngày này
          </div>
        ) : (
          viewOrders.map((order, idx) => (
            <div key={order.id} className="bg-white rounded-xl border border-gray-100 px-5 py-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-medium text-gray-400">#{viewOrders.length - idx}</span>
                    <span className="text-xs text-gray-400">{format(new Date(order.createdAt), 'HH:mm')}</span>
                    {order.note && <span className="text-xs bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full">{order.note}</span>}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {order.items.map((item) => (
                      <span key={item.name} className="text-xs bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full">
                        {item.name} ×{item.qty}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-3 ml-4">
                  <span className="font-semibold text-gray-900">{formatCurrency(order.total)}</span>
                  <button onClick={() => deleteOrder(order.id)} className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition-colors">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900">New Order</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                <X size={16} />
              </button>
            </div>

            <div className="px-6 py-5">
              {/* Menu */}
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">Chọn món</p>
              <div className="grid grid-cols-2 gap-2 mb-5">
                {MENU_ITEMS.map((menu) => (
                  <button
                    key={menu.name}
                    onClick={() => addItem(menu.name, menu.price)}
                    className="flex items-center justify-between px-3 py-2.5 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50/50 transition-colors text-left"
                  >
                    <span className="text-sm font-medium text-gray-800">{menu.name}</span>
                    <span className="text-xs text-gray-500">{formatCurrency(menu.price)}</span>
                  </button>
                ))}
              </div>

              {/* Selected items */}
              {items.length > 0 && (
                <>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">Đã chọn</p>
                  <div className="space-y-2 mb-5">
                    {items.map((item) => (
                      <div key={item.name} className="flex items-center gap-3 bg-gray-50 rounded-lg px-3 py-2">
                        <span className="text-sm flex-1 font-medium text-gray-800">{item.name}</span>
                        <div className="flex items-center gap-2">
                          <button onClick={() => updateQty(item.name, item.qty - 1)} className="w-6 h-6 rounded-full bg-white border border-gray-200 text-sm flex items-center justify-center hover:bg-gray-100">−</button>
                          <span className="text-sm w-6 text-center">{item.qty}</span>
                          <button onClick={() => updateQty(item.name, item.qty + 1)} className="w-6 h-6 rounded-full bg-white border border-gray-200 text-sm flex items-center justify-center hover:bg-gray-100">+</button>
                        </div>
                        <span className="text-sm font-medium text-gray-700 w-20 text-right">{formatCurrency(item.price * item.qty)}</span>
                        <button onClick={() => removeItem(item.name)} className="text-gray-400 hover:text-red-500 transition-colors">
                          <X size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* Note */}
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ghi chú (tên bàn, khách hàng...)"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 mb-5"
              />

              {/* Total + submit */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div>
                  <div className="text-xs text-gray-500">Tổng cộng</div>
                  <div className="text-xl font-bold text-gray-900">{formatCurrency(total)}</div>
                </div>
                <button
                  onClick={handleSubmit}
                  disabled={items.length === 0}
                  className="bg-primary-500 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Xác nhận order
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
