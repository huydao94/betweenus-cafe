'use client'
import { useState } from 'react'
import { Plus, Edit2, Trash2, Package, Search } from 'lucide-react'
import { useInventoryStore } from '@/lib/store/useInventoryStore'
import { InventoryItem } from '@/lib/types'

const UNITS = ['kg', 'L', 'pcs', 'packs', 'g', 'ml'] as const
const CATEGORIES = ['Coffee', 'Milk', 'Syrup', 'Tea', 'Food', 'Supplies', 'Other']

const CATEGORY_EMOJI: Record<string, string> = {
  Coffee: '☕', Milk: '🥛', Syrup: '🍯', Tea: '🍵', Food: '🥐', Supplies: '📦', Other: '📋',
}

const emptyForm = (): Omit<InventoryItem, 'id'> => ({
  name: '', quantity: 0, unit: 'kg', threshold: 1, category: 'Coffee',
})

export default function InventoryPage() {
  const { items, addItem, updateItem, deleteItem } = useInventoryStore()
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('All')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(emptyForm())
  const [editQtyId, setEditQtyId] = useState<string | null>(null)
  const [editQtyVal, setEditQtyVal] = useState('')

  const filtered = items.filter((item) => {
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase())
    const matchCat = filterCat === 'All' || item.category === filterCat
    return matchSearch && matchCat
  })

  const lowCount = items.filter((i) => i.quantity <= i.threshold).length
  const categories = ['All', ...CATEGORIES]

  const openAdd = () => { setForm(emptyForm()); setEditingId(null); setShowModal(true) }
  const openEdit = (item: InventoryItem) => {
    setForm({ name: item.name, quantity: item.quantity, unit: item.unit, threshold: item.threshold, category: item.category })
    setEditingId(item.id); setShowModal(true)
  }

  const handleSave = () => {
    if (!form.name.trim()) return
    if (editingId) updateItem(editingId, form)
    else addItem(form)
    setShowModal(false)
  }

  const handleQtySave = (id: string) => {
    const val = parseFloat(editQtyVal)
    if (!isNaN(val) && val >= 0) updateItem(id, { quantity: val })
    setEditQtyId(null)
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="font-mono font-bold text-2xl uppercase text-ink-900">Inventory</h1>
          <p className="font-mono text-xs text-ink-500 mt-0.5">
            {items.length} items ·{' '}
            <span className="text-red-500 font-bold">{lowCount} low stock</span>
          </p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 bg-yellow border-2 border-ink-900 px-4 py-2.5 font-mono font-bold text-xs uppercase tracking-wide hover:bg-yellow/80 transition-colors"
          style={{ boxShadow: '3px 3px 0 #0D0D0D' }}>
          <Plus size={14} /> Add Item
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-5">
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input type="text" placeholder="Tìm nguyên liệu..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="pl-8 pr-4 py-2 font-mono text-xs border-2 border-ink-900 focus:outline-none focus:ring-2 focus:ring-yellow bg-white w-48" />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {categories.map((cat) => (
            <button key={cat} onClick={() => setFilterCat(cat)}
              className={`px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wide border-2 border-ink-900 transition-all ${filterCat === cat ? 'bg-ink-900 text-white' : 'bg-white text-ink-900 hover:bg-yellow'}`}>
              {CATEGORY_EMOJI[cat] || ''} {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border-2 border-ink-900 overflow-hidden" style={{ boxShadow: '4px 4px 0 #0D0D0D' }}>
        <table className="w-full">
          <thead>
            <tr className="border-b-2 border-ink-900 bg-ink-900">
              <th className="text-left font-mono text-xs font-bold uppercase tracking-widest text-white px-5 py-3">Item</th>
              <th className="text-left font-mono text-xs font-bold uppercase tracking-widest text-white px-5 py-3">Category</th>
              <th className="text-left font-mono text-xs font-bold uppercase tracking-widest text-white px-5 py-3">Stock</th>
              <th className="text-left font-mono text-xs font-bold uppercase tracking-widest text-white px-5 py-3">Alert At</th>
              <th className="text-left font-mono text-xs font-bold uppercase tracking-widest text-white px-5 py-3">Status</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {filtered.map((item) => {
              const isLow = item.quantity <= item.threshold
              const emoji = CATEGORY_EMOJI[item.category] || '📋'
              return (
                <tr key={item.id} className="hover:bg-yellow/10 transition-colors group">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 border-2 border-ink-900 flex items-center justify-center text-lg ${isLow ? 'bg-red-50' : 'bg-yellow/30'}`}>
                        {emoji}
                      </div>
                      <span className="font-mono text-sm font-bold text-ink-900">{item.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="font-mono text-xs font-bold bg-ink-100 border border-ink-900 px-2 py-0.5">{item.category}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    {editQtyId === item.id ? (
                      <div className="flex items-center gap-2">
                        <input type="number" value={editQtyVal} onChange={(e) => setEditQtyVal(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter') handleQtySave(item.id); if (e.key === 'Escape') setEditQtyId(null) }}
                          className="w-20 font-mono text-sm border-2 border-yellow px-2 py-0.5 focus:outline-none" autoFocus />
                        <span className="font-mono text-xs text-ink-400">{item.unit}</span>
                        <button onClick={() => handleQtySave(item.id)} className="font-mono text-xs font-bold text-yellow bg-ink-900 px-2 py-0.5">✓</button>
                      </div>
                    ) : (
                      <button onClick={() => { setEditQtyId(item.id); setEditQtyVal(item.quantity.toString()) }}
                        className="font-mono text-sm text-ink-700 hover:text-yellow hover:underline transition-colors">
                        {item.quantity} {item.unit}
                      </button>
                    )}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-sm text-ink-500">{item.threshold} {item.unit}</td>
                  <td className="px-5 py-3.5">
                    <span className={`font-mono text-xs font-bold px-2.5 py-1 border-2 border-ink-900 ${isLow ? 'bg-red-500 text-white' : 'bg-yellow text-ink-900'}`}>
                      {isLow ? 'LOW' : 'GOOD'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1.5 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openEdit(item)} className="p-1.5 border-2 border-ink-900 hover:bg-yellow transition-colors text-ink-700">
                        <Edit2 size={12} />
                      </button>
                      <button onClick={() => deleteItem(item.id)} className="p-1.5 border-2 border-ink-900 hover:bg-red-500 hover:text-white hover:border-red-500 transition-colors text-ink-700">
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="py-12 text-center font-mono text-ink-400 text-sm uppercase">Không tìm thấy nguyên liệu nào</div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
          <div className="bg-white border-2 border-ink-900 w-full max-w-md" style={{ boxShadow: '6px 6px 0 #FFD600' }} onClick={(e) => e.stopPropagation()}>
            <div className="bg-ink-900 px-5 py-4 border-b-2 border-ink-900">
              <h2 className="font-mono font-bold text-white uppercase tracking-widest">{editingId ? 'Edit Item' : 'Add Item'}</h2>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block font-mono text-xs font-bold uppercase mb-1.5">Tên nguyên liệu</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full border-2 border-ink-900 px-3 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-yellow"
                  placeholder="e.g. Espresso Beans" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-xs font-bold uppercase mb-1.5">Số lượng</label>
                  <input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: parseFloat(e.target.value) || 0 })}
                    className="w-full border-2 border-ink-900 px-3 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-yellow" />
                </div>
                <div>
                  <label className="block font-mono text-xs font-bold uppercase mb-1.5">Đơn vị</label>
                  <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value as InventoryItem['unit'] })}
                    className="w-full border-2 border-ink-900 px-3 py-2 font-mono text-sm focus:outline-none bg-white">
                    {UNITS.map((u) => <option key={u}>{u}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-xs font-bold uppercase mb-1.5">Mức cảnh báo</label>
                  <input type="number" value={form.threshold} onChange={(e) => setForm({ ...form, threshold: parseFloat(e.target.value) || 0 })}
                    className="w-full border-2 border-ink-900 px-3 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-yellow" />
                </div>
                <div>
                  <label className="block font-mono text-xs font-bold uppercase mb-1.5">Danh mục</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full border-2 border-ink-900 px-3 py-2 font-mono text-sm focus:outline-none bg-white">
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <div className="flex gap-0 border-t-2 border-ink-900">
              <button onClick={() => setShowModal(false)} className="flex-1 py-3 font-mono text-xs font-bold uppercase hover:bg-ink-100 transition-colors border-r-2 border-ink-900">Hủy</button>
              <button onClick={handleSave} className="flex-1 py-3 bg-yellow font-mono text-xs font-bold uppercase hover:bg-yellow/80 transition-colors">
                {editingId ? 'Lưu' : 'Thêm mới'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
