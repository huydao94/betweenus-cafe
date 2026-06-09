'use client'
import { useState } from 'react'
import { Plus, Trash2, X, RotateCcw } from 'lucide-react'
import { useTaskStore } from '@/lib/store/useTaskStore'
import { getTodayKey } from '@/lib/utils'

const GROUPS = ['Opening', 'Brewing', 'Cleaning', 'Closing', 'Other']
const ASSIGNEES = ['Olivia Smith', 'Jamie Lee', 'Alex Rivera', 'Taylor Kim', 'Jordan Patel']

const GROUP_COLORS: Record<string, { bg: string; text: string }> = {
  Opening: { bg: '#FFD600', text: '#0D0D0D' },
  Brewing: { bg: '#0D0D0D', text: '#FFD600' },
  Cleaning: { bg: '#E63329', text: '#fff' },
  Closing: { bg: '#4CAF50', text: '#fff' },
  Other: { bg: '#666', text: '#fff' },
}

const AVATAR_COLORS = ['#E63329', '#7C3AED', '#FFD600', '#F5A623', '#0D9488']

export default function TasksPage() {
  const { tasks, toggleComplete, addTask, deleteTask, resetForDay } = useTaskStore()
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ title: '', assignee: ASSIGNEES[0], time: '08:00', group: 'Opening' })

  const today = getTodayKey()
  const todayTasks = tasks.filter((t) => t.date === today)
  const completedCount = todayTasks.filter((t) => t.completed).length
  const progressPct = todayTasks.length ? Math.round((completedCount / todayTasks.length) * 100) : 0

  const grouped = GROUPS.reduce<Record<string, typeof tasks>>((acc, group) => {
    const gt = todayTasks.filter((t) => t.group === group)
    if (gt.length > 0) acc[group] = gt.sort((a, b) => a.time.localeCompare(b.time))
    return acc
  }, {})

  const handleAdd = () => {
    if (!form.title.trim()) return
    addTask(form)
    setForm({ title: '', assignee: ASSIGNEES[0], time: '08:00', group: 'Opening' })
    setShowModal(false)
  }

  const initials = (name: string) => name.split(' ').map((n) => n[0]).join('')

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="font-mono font-bold text-2xl uppercase text-ink-900">Team & Tasks</h1>
          <p className="font-mono text-xs text-ink-500 mt-0.5">{completedCount}/{todayTasks.length} hoàn thành hôm nay</p>
        </div>
        <div className="flex gap-2">
          <button onClick={resetForDay}
            className="flex items-center gap-2 bg-white border-2 border-ink-900 px-4 py-2.5 font-mono font-bold text-xs uppercase hover:bg-yellow transition-colors"
            style={{ boxShadow: '2px 2px 0 #0D0D0D' }}>
            <RotateCcw size={13} /> Reset
          </button>
          <button onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-yellow border-2 border-ink-900 px-4 py-2.5 font-mono font-bold text-xs uppercase hover:bg-yellow/80 transition-colors"
            style={{ boxShadow: '3px 3px 0 #0D0D0D' }}>
            <Plus size={14} /> Add Task
          </button>
        </div>
      </div>

      {/* Progress */}
      <div className="bg-ink-900 border-2 border-ink-900 px-5 py-4 mb-5" style={{ boxShadow: '3px 3px 0 #FFD600' }}>
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-xs font-bold text-white uppercase tracking-widest">Tiến độ hôm nay</span>
          <span className="font-mono font-bold text-yellow text-lg">{progressPct}%</span>
        </div>
        <div className="w-full bg-white/20 h-3 border border-white/30">
          <div className="bg-yellow h-full transition-all" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      {/* Groups */}
      {Object.keys(grouped).length === 0 ? (
        <div className="bg-white border-2 border-ink-900 py-16 text-center" style={{ boxShadow: '3px 3px 0 #0D0D0D' }}>
          <p className="font-mono text-ink-400 text-sm uppercase">Chưa có task nào. Thêm task để bắt đầu.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {Object.entries(grouped).map(([group, groupTasks]) => {
            const gc = GROUP_COLORS[group] || GROUP_COLORS.Other
            const done = groupTasks.filter((t) => t.completed).length
            return (
              <div key={group} className="bg-white border-2 border-ink-900 overflow-hidden" style={{ boxShadow: '3px 3px 0 #0D0D0D' }}>
                <div className="flex items-center justify-between px-5 py-3 border-b-2 border-ink-900"
                  style={{ backgroundColor: gc.bg }}>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold uppercase tracking-widest" style={{ color: gc.text }}>{group}</span>
                    <span className="font-mono text-xs" style={{ color: gc.text, opacity: 0.7 }}>{done}/{groupTasks.length}</span>
                  </div>
                  {done === groupTasks.length && (
                    <span className="font-mono text-xs font-bold" style={{ color: gc.text }}>✓ DONE</span>
                  )}
                </div>
                <div className="divide-y divide-ink-50">
                  {groupTasks.map((task) => {
                    const ai = ASSIGNEES.indexOf(task.assignee) % AVATAR_COLORS.length
                    return (
                      <div key={task.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-yellow/5 transition-colors group">
                        <button onClick={() => toggleComplete(task.id)}
                          className={`w-5 h-5 border-2 border-ink-900 flex items-center justify-center flex-shrink-0 transition-colors ${task.completed ? 'bg-yellow' : 'hover:bg-yellow/30'}`}>
                          {task.completed && <span className="font-mono text-xs font-bold text-ink-900">✓</span>}
                        </button>
                        <div className="flex-1">
                          <span className={`font-mono text-sm ${task.completed ? 'line-through text-ink-300' : 'text-ink-900 font-bold'}`}>
                            {task.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 border-2 border-ink-900 flex items-center justify-center"
                            style={{ backgroundColor: AVATAR_COLORS[ai] }}>
                            <span className="font-mono text-white text-xs font-bold">{initials(task.assignee)}</span>
                          </div>
                          <span className="font-mono text-xs text-ink-400">{task.assignee.split(' ')[0]}</span>
                        </div>
                        <span className="font-mono text-xs text-ink-400 w-14 text-right">{task.time}</span>
                        <button onClick={() => deleteTask(task.id)}
                          className="p-1 border border-transparent hover:border-red-300 hover:bg-red-50 text-ink-200 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
          <div className="bg-white border-2 border-ink-900 w-full max-w-md" style={{ boxShadow: '6px 6px 0 #FFD600' }} onClick={(e) => e.stopPropagation()}>
            <div className="bg-ink-900 px-5 py-4 border-b-2 border-ink-900">
              <h2 className="font-mono font-bold text-white uppercase tracking-widest">Add Task</h2>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block font-mono text-xs font-bold uppercase mb-1.5">Tên task</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full border-2 border-ink-900 px-3 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-yellow"
                  placeholder="e.g. Clean espresso machine" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-xs font-bold uppercase mb-1.5">Nhân viên</label>
                  <select value={form.assignee} onChange={(e) => setForm({ ...form, assignee: e.target.value })}
                    className="w-full border-2 border-ink-900 px-3 py-2 font-mono text-sm focus:outline-none bg-white">
                    {ASSIGNEES.map((a) => <option key={a}>{a}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-xs font-bold uppercase mb-1.5">Giờ</label>
                  <input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })}
                    className="w-full border-2 border-ink-900 px-3 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-yellow" />
                </div>
              </div>
              <div>
                <label className="block font-mono text-xs font-bold uppercase mb-2">Nhóm</label>
                <div className="flex gap-2 flex-wrap">
                  {GROUPS.map((g) => {
                    const gc = GROUP_COLORS[g] || GROUP_COLORS.Other
                    return (
                      <button key={g} onClick={() => setForm({ ...form, group: g })}
                        className="px-3 py-1.5 font-mono text-xs font-bold uppercase border-2 border-ink-900 transition-all"
                        style={form.group === g ? { backgroundColor: gc.bg, color: gc.text } : { backgroundColor: '#fff', color: '#0D0D0D' }}>
                        {g}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
            <div className="flex border-t-2 border-ink-900">
              <button onClick={() => setShowModal(false)} className="flex-1 py-3 font-mono text-xs font-bold uppercase hover:bg-ink-100 transition-colors border-r-2 border-ink-900">Hủy</button>
              <button onClick={handleAdd} className="flex-1 py-3 bg-yellow font-mono text-xs font-bold uppercase hover:bg-yellow/80 transition-colors">Thêm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
