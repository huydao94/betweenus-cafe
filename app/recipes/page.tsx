'use client'
import { useState } from 'react'
import { Plus, Edit2, Trash2, X } from 'lucide-react'
import { useRecipeStore } from '@/lib/store/useRecipeStore'
import { Recipe } from '@/lib/types'
import { formatCurrency } from '@/lib/utils'

const CATEGORIES = ['Hot Coffee', 'Cold Coffee', 'Tea', 'Food', 'Other']

function emptyRecipe(): Omit<Recipe, 'id'> {
  return {
    name: '', description: '', category: 'Hot Coffee', sizes: ['8oz', '12oz'],
    ingredients: [{ name: '', amount: '' }],
    steps: [''],
    price: 0,
    emoji: '☕',
    color: '#FFD600',
  }
}

const CATEGORY_COLORS: Record<string, { bg: string; label: string }> = {
  'Hot Coffee': { bg: '#FFD600', label: '#0D0D0D' },
  'Cold Coffee': { bg: '#0D0D0D', label: '#FFD600' },
  'Tea': { bg: '#4CAF50', label: '#fff' },
  'Food': { bg: '#E63329', label: '#fff' },
  'Other': { bg: '#666', label: '#fff' },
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
    setForm({ name: recipe.name, description: recipe.description, category: recipe.category, sizes: recipe.sizes, ingredients: recipe.ingredients, steps: recipe.steps, price: recipe.price, emoji: recipe.emoji, color: recipe.color })
    setEditingId(recipe.id); setShowForm(true); setSelected(null)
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

  return (
    <div className="p-6 flex gap-4">
      {/* Left panel */}
      <div className={`${selected || showForm ? 'w-80 flex-shrink-0' : 'flex-1'}`}>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="font-mono font-bold text-2xl uppercase text-ink-900">Recipes</h1>
            <p className="font-mono text-xs text-ink-500 mt-0.5">{recipes.length} công thức</p>
          </div>
          <button onClick={openAdd} className="flex items-center gap-2 bg-yellow border-2 border-ink-900 px-4 py-2 font-mono font-bold text-xs uppercase tracking-wide hover:bg-yellow/80 transition-colors" style={{ boxShadow: '2px 2px 0 #0D0D0D' }}>
            <Plus size={14} /> Add
          </button>
        </div>

        {/* Category filter */}
        <div className="flex gap-1.5 flex-wrap mb-5">
          {categories.map((cat) => (
            <button key={cat} onClick={() => setFilterCat(cat)}
              className={`px-3 py-1 font-mono text-xs font-bold uppercase tracking-wide border-2 border-ink-900 transition-all ${filterCat === cat ? 'bg-ink-900 text-white' : 'bg-white text-ink-900 hover:bg-yellow'}`}
              style={filterCat === cat ? {} : { boxShadow: '1px 1px 0 #0D0D0D' }}>
              {cat}
            </button>
          ))}
        </div>

        {/* Recipe cards */}
        <div className={`grid ${selected || showForm ? 'grid-cols-1' : 'grid-cols-3'} gap-3`}>
          {filtered.map((recipe) => {
            const catStyle = CATEGORY_COLORS[recipe.category] || CATEGORY_COLORS.Other
            const isSelected = selected?.id === recipe.id
            return (
              <div
                key={recipe.id}
                onClick={() => { setSelected(recipe); setShowForm(false) }}
                className={`bg-white border-2 border-ink-900 cursor-pointer hover:-translate-y-0.5 transition-transform overflow-hidden ${isSelected ? 'ring-2 ring-yellow' : ''}`}
                style={{ boxShadow: isSelected ? '3px 3px 0 #FFD600' : '3px 3px 0 #0D0D0D' }}
              >
                {/* Drink image area */}
                <div
                  className="h-24 flex items-center justify-center relative overflow-hidden border-b-2 border-ink-900"
                  style={{ backgroundColor: recipe.color || '#FFD600' }}
                >
                  <span className="text-5xl">{recipe.emoji || '☕'}</span>
                  {recipe.price && (
                    <span className="absolute top-2 right-2 font-mono text-xs font-bold bg-white border border-ink-900 px-1.5 py-0.5">
                      {formatCurrency(recipe.price)}
                    </span>
                  )}
                </div>

                <div className="p-3">
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="font-mono font-bold text-sm uppercase text-ink-900">{recipe.name}</h3>
                  </div>
                  <p className="font-mono text-xs text-ink-500 mb-2 line-clamp-1">{recipe.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 border border-ink-900"
                      style={{ backgroundColor: catStyle.bg, color: catStyle.label }}>
                      {recipe.category}
                    </span>
                    <div className="flex gap-1">
                      {recipe.sizes.slice(0, 2).map((s) => (
                        <span key={s} className="font-mono text-xs bg-ink-100 px-1.5 py-0.5">{s}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Detail panel */}
      {selected && !showForm && (
        <div className="flex-1 bg-white border-2 border-ink-900 overflow-hidden" style={{ boxShadow: '4px 4px 0 #0D0D0D' }}>
          {/* Hero image */}
          <div className="h-40 flex items-center justify-center border-b-2 border-ink-900 relative"
            style={{ backgroundColor: selected.color || '#FFD600' }}>
            <span className="text-7xl">{selected.emoji || '☕'}</span>
            <div className="absolute top-4 left-4 flex gap-2">
              <button onClick={() => openEdit(selected)} className="flex items-center gap-1.5 px-3 py-1.5 bg-white border-2 border-ink-900 font-mono text-xs font-bold uppercase hover:bg-yellow transition-colors" style={{ boxShadow: '2px 2px 0 #0D0D0D' }}>
                <Edit2 size={11} /> Edit
              </button>
              <button onClick={() => { deleteRecipe(selected.id); setSelected(null) }} className="flex items-center gap-1.5 px-3 py-1.5 bg-white border-2 border-ink-900 font-mono text-xs font-bold uppercase hover:bg-red-500 hover:text-white transition-colors" style={{ boxShadow: '2px 2px 0 #0D0D0D' }}>
                <Trash2 size={11} /> Delete
              </button>
            </div>
            {selected.price && (
              <div className="absolute top-4 right-4 bg-white border-2 border-ink-900 px-3 py-1.5" style={{ boxShadow: '2px 2px 0 #0D0D0D' }}>
                <p className="font-mono font-bold text-sm">{formatCurrency(selected.price)}</p>
              </div>
            )}
          </div>

          <div className="p-6">
            <h2 className="font-mono font-bold text-2xl uppercase text-ink-900">{selected.name}</h2>
            <p className="font-mono text-xs text-ink-500 mt-1 mb-4">{selected.description}</p>

            {/* Sizes */}
            <div className="mb-5">
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-ink-500 mb-2">Sizes</p>
              <div className="flex gap-2">
                {selected.sizes.map((s) => (
                  <span key={s} className="font-mono text-xs font-bold px-3 py-1 bg-ink-100 border border-ink-900">{s}</span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              {/* Ingredients */}
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-ink-500 mb-3">Ingredients</p>
                <div className="space-y-2">
                  {selected.ingredients.map((ing, i) => (
                    <div key={i} className="flex justify-between border-b border-ink-100 pb-1.5">
                      <span className="font-mono text-xs text-ink-900">{ing.name}</span>
                      <span className="font-mono text-xs text-ink-500">{ing.amount}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Steps */}
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-ink-500 mb-3">Steps</p>
                <ol className="space-y-2">
                  {selected.steps.map((step, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="w-5 h-5 bg-yellow border border-ink-900 flex items-center justify-center font-mono text-xs font-bold flex-shrink-0">{i + 1}</span>
                      <span className="font-mono text-xs text-ink-700">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Form panel */}
      {showForm && (
        <div className="flex-1 bg-white border-2 border-ink-900 p-6 overflow-y-auto" style={{ boxShadow: '4px 4px 0 #0D0D0D' }}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-mono font-bold text-lg uppercase">{editingId ? 'Edit Recipe' : 'New Recipe'}</h2>
            <button onClick={() => setShowForm(false)} className="p-1 hover:bg-ink-100 transition-colors"><X size={16} /></button>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-mono text-xs font-bold uppercase mb-1.5">Tên</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full border-2 border-ink-900 px-3 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-yellow"
                  placeholder="e.g. Latte" />
              </div>
              <div>
                <label className="block font-mono text-xs font-bold uppercase mb-1.5">Danh mục</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full border-2 border-ink-900 px-3 py-2 font-mono text-sm focus:outline-none bg-white">
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block font-mono text-xs font-bold uppercase mb-1.5">Emoji Icon</label>
                <input value={form.emoji || ''} onChange={(e) => setForm({ ...form, emoji: e.target.value })}
                  className="w-full border-2 border-ink-900 px-3 py-2 font-mono text-2xl text-center focus:outline-none focus:ring-2 focus:ring-yellow" />
              </div>
              <div>
                <label className="block font-mono text-xs font-bold uppercase mb-1.5">Màu nền</label>
                <input type="color" value={form.color || '#FFD600'} onChange={(e) => setForm({ ...form, color: e.target.value })}
                  className="w-full h-10 border-2 border-ink-900 cursor-pointer" />
              </div>
              <div>
                <label className="block font-mono text-xs font-bold uppercase mb-1.5">Giá (VND)</label>
                <input type="number" value={form.price || ''} onChange={(e) => setForm({ ...form, price: parseInt(e.target.value) || 0 })}
                  className="w-full border-2 border-ink-900 px-3 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-yellow" />
              </div>
            </div>

            <div>
              <label className="block font-mono text-xs font-bold uppercase mb-1.5">Mô tả</label>
              <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full border-2 border-ink-900 px-3 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-yellow" />
            </div>

            <div>
              <label className="block font-mono text-xs font-bold uppercase mb-1.5">Sizes (phân cách bằng dấu phẩy)</label>
              <input value={form.sizes.join(', ')} onChange={(e) => setForm({ ...form, sizes: e.target.value.split(',').map((s) => s.trim()) })}
                className="w-full border-2 border-ink-900 px-3 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-yellow"
                placeholder="8oz, 12oz, 16oz" />
            </div>

            {/* Ingredients */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="font-mono text-xs font-bold uppercase">Ingredients</label>
                <button onClick={addIngredient} className="font-mono text-xs font-bold text-yellow bg-ink-900 px-2 py-1 hover:opacity-80">+ Add</button>
              </div>
              <div className="space-y-2">
                {form.ingredients.map((ing, i) => (
                  <div key={i} className="flex gap-2">
                    <input value={ing.name} onChange={(e) => updateIngredient(i, 'name', e.target.value)}
                      className="flex-1 border-2 border-ink-900 px-2 py-1.5 font-mono text-xs focus:outline-none" placeholder="Nguyên liệu" />
                    <input value={ing.amount} onChange={(e) => updateIngredient(i, 'amount', e.target.value)}
                      className="w-24 border-2 border-ink-900 px-2 py-1.5 font-mono text-xs focus:outline-none" placeholder="60ml" />
                    <button onClick={() => removeIngredient(i)} className="text-ink-400 hover:text-red-500 px-1"><X size={13} /></button>
                  </div>
                ))}
              </div>
            </div>

            {/* Steps */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="font-mono text-xs font-bold uppercase">Steps</label>
                <button onClick={addStep} className="font-mono text-xs font-bold text-yellow bg-ink-900 px-2 py-1 hover:opacity-80">+ Add</button>
              </div>
              <div className="space-y-2">
                {form.steps.map((step, i) => (
                  <div key={i} className="flex gap-2 items-center">
                    <span className="w-5 h-5 bg-yellow border border-ink-900 flex items-center justify-center font-mono text-xs font-bold flex-shrink-0">{i + 1}</span>
                    <input value={step} onChange={(e) => updateStep(i, e.target.value)}
                      className="flex-1 border-2 border-ink-900 px-2 py-1.5 font-mono text-xs focus:outline-none" placeholder={`Bước ${i + 1}`} />
                    <button onClick={() => removeStep(i)} className="text-ink-400 hover:text-red-500 px-1"><X size={13} /></button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-3 mt-6 pt-4 border-t-2 border-ink-100">
            <button onClick={() => setShowForm(false)} className="flex-1 py-2 border-2 border-ink-900 font-mono text-xs font-bold uppercase hover:bg-ink-100">Hủy</button>
            <button onClick={handleSave} className="flex-1 py-2 bg-yellow border-2 border-ink-900 font-mono text-xs font-bold uppercase hover:bg-yellow/80" style={{ boxShadow: '2px 2px 0 #0D0D0D' }}>
              {editingId ? 'Lưu' : 'Tạo mới'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
