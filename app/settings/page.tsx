'use client'
import { useState } from 'react'
import { Coffee, Users, Package, BookOpen } from 'lucide-react'
import { useInventoryStore } from '@/lib/store/useInventoryStore'
import { useOrderStore } from '@/lib/store/useOrderStore'
import { useRecipeStore } from '@/lib/store/useRecipeStore'
import { useTaskStore } from '@/lib/store/useTaskStore'

export default function SettingsPage() {
  const { items: inventory } = useInventoryStore()
  const { orders } = useOrderStore()
  const { recipes } = useRecipeStore()
  const { tasks } = useTaskStore()
  const [shopName, setShopName] = useState('Between Us Cafe')
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleExport = () => {
    const data = { inventory, orders, recipes, tasks, exportedAt: new Date().toISOString() }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `between-us-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Settings</h1>

      {/* Shop info */}
      <div className="bg-white rounded-xl border border-gray-100 p-5 mb-4">
        <h2 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Coffee size={15} className="text-primary-500" /> Thông tin quán
        </h2>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1.5">Tên quán</label>
          <input value={shopName} onChange={(e) => setShopName(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 mb-4" />
          <button onClick={handleSave}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${saved ? 'bg-primary-50 text-primary-600 border border-primary-200' : 'bg-primary-500 text-white hover:bg-primary-600'}`}>
            {saved ? 'Đã lưu ✓' : 'Lưu thay đổi'}
          </button>
        </div>
      </div>

      {/* Data overview */}
      <div className="bg-white rounded-xl border border-gray-100 p-5 mb-4">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Dữ liệu hiện tại</h2>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Inventory items', value: inventory.length, icon: Package },
            { label: 'Orders', value: orders.length, icon: Coffee },
            { label: 'Recipes', value: recipes.length, icon: BookOpen },
            { label: 'Tasks', value: tasks.length, icon: Users },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-center gap-3 bg-gray-50 rounded-lg px-4 py-3">
              <Icon size={16} className="text-primary-500" />
              <div>
                <div className="text-lg font-bold text-gray-900">{value}</div>
                <div className="text-xs text-gray-500">{label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Export */}
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-2">Backup dữ liệu</h2>
        <p className="text-xs text-gray-500 mb-4">
          Xuất toàn bộ dữ liệu ra file JSON để backup. Dữ liệu được lưu trên trình duyệt (localStorage).
        </p>
        <button onClick={handleExport}
          className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
          Xuất dữ liệu JSON
        </button>
      </div>
    </div>
  )
}
