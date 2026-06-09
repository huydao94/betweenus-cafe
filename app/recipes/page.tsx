'use client'
import { useState } from 'react'
import { Plus, Edit2, Trash2, X, ChevronRight, BookOpen } from 'lucide-react'
import { useRecipeStore } from '@/lib/store/useRecipeStore'
import { Recipe } from '@/lib/types'
import { generateId, formatCurrency } from '@/lib/utils'

const CATEGORIES = ['Hot Coffee', 'Cold Coffee', 'Tea', 'Food', 'Other']

function emptyRecipe(): Omit<Recipe, 'id'> {
  return {
    name: '', description: '', category: 'Hot Coffee', sizes: ['8oz', '12oz'],
    ingredients: [{ name: '', amount: '' }],
    steps: [''],
    price: 0,
  }
}

export default function RecipesPage() {
  const { recipes, addRecipe, updateRecipe, deleteRecipe } = useRecipeStore()
  const [selected, setSelected] = useState<Recipe | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyRecipe())
  const [filterCat, setFilterCat] = useState('All')

  const categories = ['All', ...CATEGORIES]
  const filtered = recipes.filter((r) => filterCat === 'All' || r.category === filterCat)

  const openAdd = () => { setForm(emptyRecipe()); setEditingId(null); setShowForm(true); setSelected(null) }
  const openEdit = (recipe: Recipe) => {
    setForm({ name: recipe.name, description: recipe.description, category: recipe.category, sizes: recipe.sizes, ingredients: recipe.ingredients, steps: recipe.steps, price: recipe.price })
    setEditingId(recipe.id)
    setShowForm(true)
    setSelected(null)
  }

  const handleSave = () => {
    if (!form.name.trim()) return
    if (editingId) updateRecipe(editingId, form)
    else addRecipe(form)
    setShowForm(false)
  }

  const addIngredient = () => setForm((f) => ({ ...f, ingredients: [...f.ingredients, { name: '', amount: '' }] }))
  const removeIngredient = (i: number) => setForm((f) => ({ ...f, ingredients: f.ingredients.filter((_, idx) => idx !== i) }))
  const updateIngredient = (i: number, field: 'name' | 'amount', val: string) =>
    setForm((f) => ({ ...f, ingredients: f.ingredients.map((ing, idx) => idx === i ? { ...ing, [field]: val } : ing) }))

  const addStep = () => setForm((f) => ({ ...f, steps: [...f.steps, ''] }))
  const removeStep = (i: number) => setForm((f) => ({ ...f, steps: f.steps.filter((_, idx) => idx !== i) }))
  const updateStep = (i: number, val: string) =>
    setForm((f) => ({ ...f, steps: f.steps.map((s, idx) => idx === i ? val : s) }))

  const categoryColors: Record<string, string> = {
    'Hot Coffee': 'bg-amber-50 text-amber-700',
    'Cold Coffee': 'bg-blue-50 text-blue-700',
    'Tea': 'bg-green-50 text-green-700',
    'Food': 'bg-orange-50 text-orange-700',
    'Other': 'bg-gray-100 text-gray-600',
  }

  return (
    <div className="p-8 flex gap-6">
      {/* Left: Recipe list */}
      <div className={`${selected || showForm ? 'w-80 flex-shrink-0' : 'flex-1'}`}>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Recipes</h1>
            <p className="text-gray-500 text-sm mt-0.5">{recipes.length} công thức</p>
          </div>
          <button onClick={openAdd} className="flex items-center gap-2 bg-primary-500 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors">
            <Plus size={16} /> Add Recipe
          </button>
        </div>

        {/* Filter */}
        <div className="flex gap-1 flex-wrap mb-5">
          {categories.map((cat) => (
            <button key={cat} onClick={() => setFilterCat(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filterCat === cat ? 'bg-primary-500 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
              {cat}
            </button>
          ))}
        </div>

        {/* Cards */}
        <div className={`grid ${selected || showForm ? 'grid-cols-1' : 'grid-cols-3'} gap-3`}>
          {filtered.map((recipe) => (
            <div
              key={recipe.id}
              onClick={() => { setSelected(recipe); setShowForm(false) }}
              className={`bg-white rounded-xl border p-4 cursor-pointer hover:shadow-sm transition-all ${selected?.id === recipe.id ? 'border-primary-300 ring-1 ring-primary-200' : 'border-gray-100'}`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center">
                  <BookOpen size={18} className="text-primary-500" />
                </div>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${categoryColors[recipe.category] || 'bg-gray-100 text-gray-600'}`}>
                  {recipe.category}
                </span>
              </div>
              <h3 className="font-semibold text-gray-900 text-sm mt-3">{recipe.name}</h3>
              <p className="text-xs text-gray-400 mt-1 line-clamp-2">{recipe.description}</p>
              {recipe.price && (
                <p className="text-xs font-medium text-primary-600 mt-2">{formatCurrency(recipe.price)}</p>
              )}
              <div className="flex items-center justify-between mt-3">
                <div className="flex gap-1 flex-wrap">
                  {recipe.sizes.slice(0, 2).map((s) => (
                    <span key={s} className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">{s}</span>
                  ))}
                </div>
                <ChevronRight size={14} className="text-gray-400" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right: Detail panel */}
      {selected && !showForm && (
        <div className="flex-1 bg-white rounded-xl border border-gray-100 p-6">
          <div className="flex items-start justify-between mb-5">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${categoryColors[selected.category] || 'bg-gray-100 text-gray-600'}`}>
                  {selected.category}
                </span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900">{selected.name}</h2>
              <p className="text-gray-500 text-sm mt-1">{selected.description}</p>
              {selected.price && <p className="text-primary-600 font-semibold mt-1">{formatCurrency(selected.price)}</p>}
            </div>
            <div className="flex gap-2">
              <button onClick={() => openEdit(selected)} className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                <Edit2 size={12} /> Edit
              </button>
              <button onClick={() => { deleteRecipe(selected.id); setSelected(null) }} className="flex items-center gap-1.5 px-3 py-1.5 border border-red-200 rounded-lg text-xs font-medium text-red-500 hover:bg-red-50 transition-colors">
                <Trash2 size={12} /> Delete
              </button>
            </div>
          </div>

          {/* Sizes */}
          <div className="mb-5">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Sizes</p>
            <div className="flex gap-2">
              {selected.sizes.map((s) => (
                <span key={s} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">{s}</span>
              ))}
            </div>
          </div>

          {/* Ingredients */}
          <div className="mb-5">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">Ingredients</p>
            <div className="space-y-2">
              {selected.ingredients.map((ing, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <span className="text-sm text-gray-700">{ing.name}</span>
                  <span className="text-sm text-gray-400">{ing.amount}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Steps */}
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">Steps</p>
            <ol className="space-y-3">
              {selected.steps.map((step, i) => (
                <li key={i} className="flex gap-3">
                  <span className="w-6 h-6 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0">
                    {i + 1}
                  </span>
                  <span className="text-sm text-gray-700 pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}

      {/* Form panel */}
      {showForm && (
        <div className="flex-1 bg-white rounded-xl border border-gray-100 p-6 overflow-y-auto max-h-screen">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-gray-900">{editingId ? 'Edit Recipe' : 'New Recipe'}</h2>
            <button onClick={() => setShowForm(false)} className="p-1.5 hover:bg-gray-100 rounded-lg"><X size={16} /></button>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Tên</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                  placeholder="e.g. Latte" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Danh mục</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 bg-white">
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Mô tả</label>
              <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                placeholder="Mô tả ngắn về món này" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Sizes (phân cách bằng dấu phẩy)</label>
                <input value={form.sizes.join(', ')} onChange={(e) => setForm({ ...form, sizes: e.target.value.split(',').map((s) => s.trim()) })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                  placeholder="8oz, 12oz, 16oz" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Giá (VND)</label>
                <input type="number" value={form.price || ''} onChange={(e) => setForm({ ...form, price: parseInt(e.target.value) || 0 })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                  placeholder="55000" />
              </div>
            </div>

            {/* Ingredients */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-gray-600">Ingredients</label>
                <button onClick={addIngredient} className="text-xs text-primary-600 font-medium hover:underline">+ Add</button>
              </div>
              <div className="space-y-2">
                {form.ingredients.map((ing, i) => (
                  <div key={i} className="flex gap-2">
                    <input value={ing.name} onChange={(e) => updateIngredient(i, 'name', e.target.value)}
                      className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                      placeholder="Tên nguyên liệu" />
                    <input value={ing.amount} onChange={(e) => updateIngredient(i, 'amount', e.target.value)}
                      className="w-28 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                      placeholder="60ml" />
                    <button onClick={() => removeIngredient(i)} className="text-gray-400 hover:text-red-500 transition-colors px-1">
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Steps */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-gray-600">Steps</label>
                <button onClick={addStep} className="text-xs text-primary-600 font-medium hover:underline">+ Add</button>
              </div>
              <div className="space-y-2">
                {form.steps.map((step, i) => (
                  <div key={i} className="flex gap-2 items-start">
                    <span className="w-6 h-6 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 mt-2">{i + 1}</span>
                    <input value={step} onChange={(e) => updateStep(i, e.target.value)}
                      className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                      placeholder={`Bước ${i + 1}`} />
                    <button onClick={() => removeStep(i)} className="text-gray-400 hover:text-red-500 transition-colors px-1 mt-2">
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-3 mt-6 pt-4 border-t border-gray-100">
            <button onClick={() => setShowForm(false)} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50">Hủy</button>
            <button onClick={handleSave} className="flex-1 py-2 bg-primary-500 text-white rounded-lg text-sm font-medium hover:bg-primary-600">
              {editingId ? 'Lưu thay đổi' : 'Tạo công thức'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
