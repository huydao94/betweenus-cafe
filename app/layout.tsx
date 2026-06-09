import type { Metadata } from 'next'
import './globals.css'
import Sidebar from '@/components/layout/Sidebar'

export const metadata: Metadata = {
  title: 'Between Us — Coffee Shop Manager',
  description: 'The all-in-one management tool for coffee shops',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="vi">
      <body className="bg-[#faf7f2]">
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="ml-56 flex-1 min-h-screen">
            {children}
          </main>
        </div>
      </body>
    </html>
  )
}
