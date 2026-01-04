// src/app/dashboard/layout.tsx
import { getSession } from "@/lib/session"
import { redirect } from "next/navigation"
import Link from "next/link"
import { CalendarDays, LayoutDashboard, LogOut, PlusCircle, History, Users, DoorOpen, Settings, FileText, ListChecks } from "lucide-react"
import { Button } from "@/components/ui/button"
import { logout } from "@/app/_actions/auth-actions"


export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()

  // Security Check: ถ้ายังไม่ Login ให้ดีดออก
  if (!session.user?.isLoggedIn) {
    redirect("/login")
  }

  return (
    <div className="flex h-screen bg-slate-100">
      {/* Sidebar เมนูด้านซ้าย */}
      <aside className="w-64 bg-white border-r shadow-sm flex flex-col hidden md:flex">
        <div className="p-6 border-b">
          <h1 className="text-xl font-bold text-pink-600">TUNorth System</h1>
          <p className="text-sm text-slate-500">ยินดีต้อนรับ, {session.user.firstName}</p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <Link href="/dashboard">
            <Button variant="ghost" className="w-full justify-start gap-2">
              <LayoutDashboard className="w-4 h-4" /> ภาพรวม
            </Button>
          </Link>
          <Link href="/dashboard/booking">
            <Button variant="ghost" className="w-full justify-start gap-2">
              <PlusCircle className="w-4 h-4" /> จองห้องประชุม
            </Button>
          </Link>
          {/* อนาคตอาจจะมีเมนูประวัติการจอง */}
          {/* <Link href="/dashboard/history">
            <Button variant="ghost" className="w-full justify-start gap-2">
              <History className="w-4 h-4" /> ประวัติการจอง
            </Button>
          </Link> */}

          {session.user.role === 'admin' && (
            <div className="pt-4 mt-4 border-t space-y-1">
              <p className="px-4 text-xs font-semibold text-slate-400 mb-2">ผู้ดูแลระบบ</p>

              <Link href="/dashboard/admin">
                <Button variant="ghost" className="w-full justify-start gap-2">
                  <LayoutDashboard className="w-4 h-4" /> ภาพรวมระบบ
                </Button>
              </Link>

              <Link href="/dashboard/admin/bookings">
                <Button variant="ghost" className="w-full justify-start gap-2">
                  <ListChecks className="w-4 h-4" /> จัดการการจอง
                </Button>
              </Link>

              <Link href="/dashboard/admin/rooms">
                <Button variant="ghost" className="w-full justify-start gap-2">
                  <DoorOpen className="w-4 h-4" /> จัดการห้องประชุม
                </Button>
              </Link>

              <Link href="/dashboard/admin/users">
                <Button variant="ghost" className="w-full justify-start gap-2">
                  <Users className="w-4 h-4" /> จัดการผู้ใช้
                </Button>
              </Link>

              {/* เมนูเสริมอนาคต */}
              <Link href="/dashboard/admin/audit">
                <Button variant="ghost" className="w-full justify-start gap-2">
                  <FileText className="w-4 h-4" /> Audit Log
                </Button>
              </Link>
              <Link href="/dashboard/admin/settings">
                <Button variant="ghost" className="w-full justify-start gap-2">
                  <Settings className="w-4 h-4" /> ตั้งค่าระบบ
                </Button>
              </Link>
            </div>
          )}

          <Link href="/" target="_blank">
            <Button variant="ghost" className="w-full justify-start gap-2">
              <CalendarDays className="w-4 h-4" /> ไปหน้าปฏิทินรวม
            </Button>
          </Link>
        </nav>

        <div className="p-4 border-t">
          <form action={logout}>
            <Button variant="outline" className="w-full gap-2 text-red-600 hover:text-red-700 hover:bg-red-50">
              <LogOut className="w-4 h-4" /> ออกจากระบบ
            </Button>
          </form>
        </div>
      </aside>

      {/* Main Content เนื้อหาด้านขวา */}
      <main className="flex-1 overflow-y-auto p-8">
        {children}
      </main>
    </div>
  )
}