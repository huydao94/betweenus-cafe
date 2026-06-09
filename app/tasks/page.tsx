'use client'
import { useState } from 'react'
import { Plus, Trash2, X, RotateCcw, CheckCircle2 } from 'lucide-react'
import { useTaskStore } from '@/lib/store/useTaskStore'
import { getTodayKey } from '@/lib/utils'

const GROUPS = ['Opening', 'Brewing', 'Cleaning', 'Closing', 'Other']
const ASSIGNEES = ['Olivia Smith', 'Jamie Lee', 'Alex Rivera', 'Taylor Kim', 'Jordan Patel']

export default function TasksPage() {
  const { tasks, toggleComplete, addTask, deleteTask, resetForDay } = useTaskStore()
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ title: '', assignee: ASSIGNEES[0], time: '08:00', group: 'Opening' })

  const today = getTodayKey()
  const todayTasks = tasks.filter((t) => t.date === today)
  const completedCount = todayTasks.filter((t) => t.completed).length

  const grouped = GROUPS.reduce<Record<string, typeof tasks>>((acc, group) => {
    const groupTasks = todayTasks.filter((t) => t.group === group)
    if (groupTasks.length > 0) acc[group] = groupTasks.sort((a, b) => a.time.localeCompare(b.time))
    return acc
  }, {})

  const handleAdd = () => {
    if (!form.title.trim()) return
    addTask(form)
    setForm({ title: '', assignee: ASSIGNEES[0], time: '08:00', group: 'Opening' })
    setShowModal(false)
  }

  const groupColors: Record<string, string> = {
    Opening: 'bg-amber-50 text-amber-700 border-amber-200',
    Brewing: 'bg-primary-50 text-primary-700 border-primary-200',
    Cleaning: 'bg-blue-50 text-blue-700 border-blue-200',
    Closing: 'bg-purple-50 text-purple-700 border-purple-200',
    Other: 'bg-gray-100 text-gray-600 border-gray-200',
  }

  const assigneeInitials = (name: string) => name.split(' ').map((n) => n[0]).join('')

  const avatarColors = ['bg-rose-400', 'bg-violet-400', 'bg-primary-500', 'bg-amber-400', 'bg-sky-400']

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Team & Tasks</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {completedCount}/{todayTasks.length} tasks hoàn thành hôm nay
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={resetForDay}
            className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
          >
            <RotateCcw size={14} /> Reset ngày mới
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-primary-500 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors"
          >
            <Plus size={16} /> Add Task
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="bg-white rounded-xl border border-gray-100 px-5 py-4 mb-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Tiến độ hôm nay</span>
          <span className="text-sm font-semibold text-primary-600">{todayTasks.length > 0 ? Math.round((completedCount / todayTasks.length) * 100) : 0}%</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2">
          <div
            className="bg-primary-500 h-2 rounded-full transition-all"
            style={{ width: todayTasks.length ? `${(completedCount / todayTasks.length) * 100}%` : '0%' }}
          />
        </div>
      </div>

      {/* Task groups */}
      {Object.keys(grouped).length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 py-16 text-center text-gray-400 text-sm">
          Chưa có task nào hôm nay. Thêm task để bắt đầu.
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(grouped).map(([group, groupTasks]) => {
            const groupCompleted = groupTasks.filter((t) => t.completed).length
            return (
              <div key={group} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-50">
                  <div className="flex items-center gap-2.5">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${groupColors[group] || groupColors.Other}`}>
                      {group}
                    </span>
                    <span className="text-xs text-gray-400">{groupCompleted}/{groupTasks.length}</span>
                  </div>
                  {groupCompleted === groupTasks.length && (
                    <CheckCircle2 size={15} className="text-primary-500" />
                  )}
                </div>
                <div className="divide-y divide-gray-50">
                  {groupTasks.map((task) => {
                    const assigneeIdx = ASSIGNEES.indexOf(task.assignee) % avatarColors.length
                    return (
                      <div key={task.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50/50 transition-colors group">
                        <button
                          onClick={() => toggleComplete(task.id)}
                          className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${task.completed ? 'bg-primary-500 border-primary-500' : 'border-gray-300 hover:border-primary-400'}`}
                        >
                          {task.completed && (
                            <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                              <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                        </button>

                        <div className="flex-1">
                          <span className={`text-sm ${task.completed ? 'line-through text-gray-400' : 'text-gray-800 font-medium'}`}>
                            {task.title}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className={`w-6 h-6 rounded-full ${avatarColors[assigneeIdx] || 'bg-gray-400'} flex items-center justify-center`}>
                            <span className="text-white text-xs font-medium">{assigneeInitials(task.assignee)}</span>
                          </div>
                          <span className="text-xs text-gray-400 w-16">{task.assignee.split(' ')[0]}</span>
                        </div>

                        <span className="text-xs text-gray-400 w-16 text-right">{task.time}</span>

                        <button
                          onClick={() => deleteTask(task.id)}
                          className="p-1.5 hover:bg-red-50 rounded-lg text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 size={13} />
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
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-gray-900">Add Task</h2>
              <button onClick={() => setShowModal(false)}><X size={16} className="text-gray-400" /></button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Tên task</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                  placeholder="e.g. Clean espresso machine" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Nhân viên</label>
                  <select value={form.assignee} onChange={(e) => setForm({ ...form, assignee: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 bg-white">
                    {ASSIGNEES.map((a) => <option key={a}>{a}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Giờ</label>
                  <input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Nhóm</label>
                <div className="flex gap-2 flex-wrap">
                  {GROUPS.map((g) => (
                    <button key={g} onClick={() => setForm({ ...form, group: g })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${form.group === g ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50">Hủy</button>
              <button onClick={handleAdd} className="flex-1 py-2 bg-primary-500 text-white rounded-lg text-sm font-medium hover:bg-primary-600">Thêm task</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
