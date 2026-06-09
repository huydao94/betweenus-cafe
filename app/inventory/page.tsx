'use client'
import { useState } from 'react'
import { Plus, Edit2, Trash2, Package, Search } from 'lucide-react'
import { useInventoryStore } from '@/lib/store/useInventoryStore'
import { InventoryItem } from '@/lib/types'
import { generateId } from '@/lib/utils'

const UNITS = ['kg', 'L', 'pcs', 'packs', 'g', 'ml'] as const
const CATEGORIES = ['Coffee', 'Milk', 'Syrup', 'Tea', 'Food', 'Supplies', 'Other']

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
    setEditingId(item.id)
    setShowModal(true)
  }

  const handleSave = () => {
    if (!form.name.trim()) return
    if (editingId) {
      updateItem(editingId, form)
    } else {
      addItem(form)
    }
    setShowModal(false)
  }

  const handleQtySave = (id: string) => {
    const val = parseFloat(editQtyVal)
    if (!isNaN(val) && val >= 0) updateItem(id, { quantity: val })
    setEditQtyId(null)
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Inventory</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {items.length} items · <span className="text-red-500">{lowCount} low stock</span>
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-primary-500 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors"
        >
          <Plus size={16} /> Add Item
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-6">
        <div className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Tìm nguyên liệu..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-300 bg-white"
          />
        </div>
        <div className="flex gap-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCat(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filterCat === cat ? 'bg-primary-500 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wide px-5 py-3.5">Item</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wide px-5 py-3.5">Category</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wide px-5 py-3.5">Stock</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wide px-5 py-3.5">Alert At</th>
              <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wide px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map((item) => {
              const isLow = item.quantity <= item.threshold
              return (
                <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                        <Package size={14} className="text-gray-500" />
                      </div>
                      <span className="text-sm font-medium text-gray-900">{item.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{item.category}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    {editQtyId === item.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={editQtyVal}
                          onChange={(e) => setEditQtyVal(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter') handleQtySave(item.id); if (e.key === 'Escape') setEditQtyId(null) }}
                          className="w-20 text-sm border border-primary-300 rounded px-2 py-0.5 focus:outline-none"
                          autoFocus
                        />
                        <span className="text-xs text-gray-400">{item.unit}</span>
                        <button onClick={() => handleQtySave(item.id)} className="text-xs text-primary-600 font-medium">Save</button>
                      </div>
                    ) : (
                      <button
                        onClick={() => { setEditQtyId(item.id); setEditQtyVal(item.quantity.toString()) }}
                        className="text-sm text-gray-700 hover:text-primary-600 transition-colors"
                      >
                        {item.quantity} {item.unit}
                      </button>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-500">{item.threshold} {item.unit}</td>
                  <td className="px-5 py-3.5">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${isLow ? 'bg-red-50 text-red-500' : 'bg-primary-50 text-primary-600'}`}>
                      {isLow ? 'Low' : 'Good'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2 justify-end">
                      <button onClick={() => openEdit(item)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-400 hover:text-gray-700">
                        <Edit2 size={13} />
                      </button>
                      <button onClick={() => deleteItem(item.id)} className="p-1.5 hover:bg-red-50 rounded-lg transition-colors text-gray-400 hover:text-red-500">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="py-12 text-center text-gray-400 text-sm">Không tìm thấy nguyên liệu nào</div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-gray-900 mb-5">{editingId ? 'Edit Item' : 'Add Item'}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Tên nguyên liệu</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                  placeholder="e.g. Espresso Beans" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Số lượng</label>
                  <input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: parseFloat(e.target.value) || 0 })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Đơn vị</label>
                  <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value as InventoryItem['unit'] })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 bg-white">
                    {UNITS.map((u) => <option key={u}>{u}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Mức cảnh báo</label>
                  <input type="number" value={form.threshold} onChange={(e) => setForm({ ...form, threshold: parseFloat(e.target.value) || 0 })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Danh mục</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 bg-white">
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50">
                Hủy
              </button>
              <button onClick={handleSave} className="flex-1 py-2 bg-primary-500 text-white rounded-lg text-sm font-medium hover:bg-primary-600">
                {editingId ? 'Lưu thay đổi' : 'Thêm mới'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
