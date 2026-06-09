'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  BookOpen,
  Users,
  BarChart2,
  Settings,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/orders', label: 'Orders', icon: ShoppingBag },
  { href: '/inventory', label: 'Inventory', icon: Package },
  { href: '/recipes', label: 'Recipes', icon: BookOpen },
  { href: '/tasks', label: 'Team & Tasks', icon: Users },
  { href: '/reports', label: 'Reports', icon: BarChart2 },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-56 min-h-screen bg-ink-900 flex flex-col py-6 px-4 fixed left-0 top-0 z-30 border-r-2 border-ink-900">
      {/* Logo */}
      <div className="flex items-center gap-2.5 mb-10 px-2">
        <div className="w-8 h-8 bg-yellow flex items-center justify-center border-2 border-ink-900">
          <span className="text-base">☕</span>
        </div>
        <span className="font-mono font-bold text-white text-sm tracking-widest uppercase">between us</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 text-xs font-mono font-bold uppercase tracking-wider transition-all',
                active
                  ? 'bg-yellow text-ink-900'
                  : 'text-white/60 hover:text-white hover:bg-white/10'
              )}
            >
              <Icon size={14} />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Settings */}
      <Link
        href="/settings"
        className="flex items-center gap-3 px-3 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-white/40 hover:text-white hover:bg-white/10 transition-all mt-4 border-t border-white/10 pt-4"
      >
        <Settings size={14} />
        Settings
      </Link>
    </aside>
  )
}
