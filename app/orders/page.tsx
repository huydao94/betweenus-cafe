'use client'
import { useState } from 'react'
import { Plus, Trash2, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { useOrderStore } from '@/lib/store/useOrderStore'
import { OrderItem } from '@/lib/types'
import { formatCurrency, getTodayKey } from '@/lib/utils'
import { format, subDays, addDays } from 'date-fns'

const MENU_ITEMS = [
  { name: 'Latte', price: 55000, emoji: '☕', color: '#FFD600' },
  { name: 'Cappuccino', price: 55000, emoji: '☕', color: '#E63329' },
  { name: 'Espresso', price: 45000, emoji: '⚡', color: '#333333' },
  { name: 'Cold Brew', price: 65000, emoji: '🧊', color: '#0D0D0D' },
  { name: 'Matcha Latte', price: 60000, emoji: '🍵', color: '#4CAF50' },
  { name: 'Oat Milk Latte', price: 65000, emoji: '🥛', color: '#F5A623' },
  { name: 'Croissant', price: 35000, emoji: '🥐', color: '#C8860A' },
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
    const next = dir === -1 ? subDays(new Date(viewDate), 1) : addDays(new Date(viewDate), 1)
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
    setItems([]); setNote(''); setShowModal(false)
  }

  const openModal = () => { setItems([]); setNote(''); setShowModal(true) }

  const getMenuEmoji = (name: string) => MENU_ITEMS.find((m) => m.name === name)?.emoji || '☕'
  const getMenuColor = (name: string) => MENU_ITEMS.find((m) => m.name === name)?.color || '#FFD600'

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="font-mono font-bold text-2xl uppercase text-ink-900">Orders</h1>
          <p className="font-mono text-xs text-ink-500 mt-0.5">Theo dõi đơn hàng mỗi ngày</p>
        </div>
        <button onClick={openModal}
          className="flex items-center gap-2 bg-yellow border-2 border-ink-900 px-4 py-2.5 font-mono font-bold text-xs uppercase tracking-wide hover:bg-yellow/80 transition-colors"
          style={{ boxShadow: '3px 3px 0 #0D0D0D' }}>
          <Plus size={14} /> New Order
        </button>
      </div>

      {/* Date navigator */}
      <div className="bg-ink-900 border-2 border-ink-900 px-5 py-4 mb-4 flex items-center justify-between"
        style={{ boxShadow: '3px 3px 0 #FFD600' }}>
        <button onClick={() => navigateDate(-1)} className="p-1 hover:bg-white/10 text-white transition-colors">
          <ChevronLeft size={18} />
        </button>
        <div className="text-center">
          <p className="font-mono font-bold text-white uppercase tracking-widest text-sm">
            {isToday ? 'Hôm nay' : format(new Date(viewDate), 'EEEE')}
          </p>
          <p className="font-mono text-yellow text-xs mt-0.5">{format(new Date(viewDate), 'dd/MM/yyyy')}</p>
        </div>
        <button onClick={() => navigateDate(1)} disabled={isToday}
          className="p-1 hover:bg-white/10 text-white transition-colors disabled:opacity-20">
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label: 'Tổng order', value: viewOrders.length.toString(), bg: 'bg-yellow' },
          { label: 'Tổng doanh thu', value: formatCurrency(totalRevenue), bg: 'bg-ink-900 text-white' },
          { label: 'TB / order', value: viewOrders.length ? formatCurrency(Math.round(totalRevenue / viewOrders.length)) : '—', bg: 'bg-white' },
        ].map(({ label, value, bg }) => (
          <div key={label} className={`${bg} border-2 border-ink-900 px-4 py-3`} style={{ boxShadow: '2px 2px 0 #0D0D0D' }}>
            <p className={`font-mono text-xs uppercase tracking-widest mb-1 ${bg.includes('ink-900') ? 'text-white/60' : 'text-ink-500'}`}>{label}</p>
            <p className={`font-mono font-bold text-xl ${bg.includes('ink-900') ? 'text-white' : 'text-ink-900'}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Orders list */}
      <div className="space-y-2">
        {viewOrders.length === 0 ? (
          <div className="bg-white border-2 border-ink-900 py-16 text-center" style={{ boxShadow: '3px 3px 0 #0D0D0D' }}>
            <p className="font-mono text-ink-400 text-sm uppercase">Chưa có order nào</p>
          </div>
        ) : viewOrders.map((order, idx) => (
          <div key={order.id} className="bg-white border-2 border-ink-900 px-5 py-4" style={{ boxShadow: '2px 2px 0 #0D0D0D' }}>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2.5">
                  <span className="font-mono text-xs font-bold text-ink-400">#{viewOrders.length - idx}</span>
                  <span className="font-mono text-xs text-ink-400">{format(new Date(order.createdAt), 'HH:mm')}</span>
                  {order.note && (
                    <span className="font-mono text-xs font-bold bg-yellow border border-ink-900 px-2 py-0.5">{order.note}</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {order.items.map((item) => (
                    <div key={item.name} className="flex items-center gap-1.5 bg-ink-50 border border-ink-200 px-2 py-1">
                      <span className="text-sm">{getMenuEmoji(item.name)}</span>
                      <span className="font-mono text-xs text-ink-700">{item.name}</span>
                      <span className="font-mono text-xs font-bold text-ink-900">×{item.qty}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3 ml-4">
                <span className="font-mono font-bold text-ink-900">{formatCurrency(order.total)}</span>
                <button onClick={() => deleteOrder(order.id)} className="p-1.5 hover:bg-red-50 border border-transparent hover:border-red-200 text-ink-300 hover:text-red-500 transition-colors">
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
          <div className="bg-white border-2 border-ink-900 w-full max-w-lg max-h-[90vh] overflow-y-auto" style={{ boxShadow: '6px 6px 0 #FFD600' }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4 border-b-2 border-ink-900 bg-ink-900">
              <h2 className="font-mono font-bold text-white uppercase tracking-widest">New Order</h2>
              <button onClick={() => setShowModal(false)} className="text-white/60 hover:text-white"><X size={16} /></button>
            </div>

            <div className="p-5">
              {/* Menu grid */}
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-ink-500 mb-3">Chọn món</p>
              <div className="grid grid-cols-2 gap-2 mb-5">
                {MENU_ITEMS.map((menu) => (
                  <button key={menu.name} onClick={() => addItem(menu.name, menu.price)}
                    className="flex items-center gap-3 border-2 border-ink-900 p-3 hover:bg-yellow transition-colors text-left group"
                    style={{ boxShadow: '2px 2px 0 #0D0D0D' }}>
                    <div className="w-10 h-10 flex items-center justify-center border-2 border-ink-900 text-xl flex-shrink-0"
                      style={{ backgroundColor: menu.color }}>
                      {menu.emoji}
                    </div>
                    <div>
                      <p className="font-mono text-xs font-bold uppercase text-ink-900">{menu.name}</p>
                      <p className="font-mono text-xs text-ink-500">{formatCurrency(menu.price)}</p>
                    </div>
                  </button>
                ))}
              </div>

              {/* Selected items */}
              {items.length > 0 && (
                <>
                  <p className="font-mono text-xs font-bold uppercase tracking-widest text-ink-500 mb-3">Đã chọn</p>
                  <div className="space-y-2 mb-5">
                    {items.map((item) => (
                      <div key={item.name} className="flex items-center gap-3 bg-ink-50 border border-ink-200 px-3 py-2">
                        <span className="text-lg">{getMenuEmoji(item.name)}</span>
                        <span className="font-mono text-xs font-bold flex-1 uppercase">{item.name}</span>
                        <div className="flex items-center gap-2">
                          <button onClick={() => updateQty(item.name, item.qty - 1)} className="w-6 h-6 border-2 border-ink-900 font-mono text-xs font-bold flex items-center justify-center hover:bg-yellow">−</button>
                          <span className="font-mono text-sm font-bold w-6 text-center">{item.qty}</span>
                          <button onClick={() => updateQty(item.name, item.qty + 1)} className="w-6 h-6 border-2 border-ink-900 font-mono text-xs font-bold flex items-center justify-center hover:bg-yellow">+</button>
                        </div>
                        <span className="font-mono text-xs font-bold w-20 text-right">{formatCurrency(item.price * item.qty)}</span>
                        <button onClick={() => removeItem(item.name)} className="text-ink-400 hover:text-red-500"><X size={13} /></button>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <input value={note} onChange={(e) => setNote(e.target.value)}
                placeholder="Ghi chú (tên bàn, khách...)"
                className="w-full border-2 border-ink-900 px-3 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-yellow mb-5" />

              <div className="flex items-center justify-between pt-4 border-t-2 border-ink-100">
                <div>
                  <p className="font-mono text-xs text-ink-500 uppercase">Tổng cộng</p>
                  <p className="font-mono font-bold text-2xl text-ink-900">{formatCurrency(total)}</p>
                </div>
                <button onClick={handleSubmit} disabled={items.length === 0}
                  className="bg-yellow border-2 border-ink-900 px-6 py-2.5 font-mono font-bold text-xs uppercase tracking-wide disabled:opacity-30 hover:bg-yellow/80 transition-colors"
                  style={{ boxShadow: '2px 2px 0 #0D0D0D' }}>
                  Xác nhận
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
