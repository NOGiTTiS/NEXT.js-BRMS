// src/app/page.tsx
import CalendarView from "@/components/calendar/CalendarView"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 pb-10">
      {/* Navbar อย่างง่าย */}
      <nav className="bg-white border-b px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
           <div className="w-8 h-8 bg-pink-600 rounded-lg"></div> {/* โลโก้สมมติ */}
           <h1 className="font-bold text-xl text-slate-800">TUNorth-BRMS</h1>
        </div>
        <div>
          <Link href="/login">
            <Button>เข้าสู่ระบบ (สำหรับครู)</Button>
          </Link>
        </div>
      </nav>

      {/* ส่วนเนื้อหาหลัก */}
      <div className="container mx-auto px-4 pt-8">
        <div className="mb-6">
            <h1 className="text-3xl font-bold text-slate-900">ปฏิทินการใช้ห้องประชุม</h1>
            <p className="text-slate-500 mt-1">
                โรงเรียนเตรียมอุดมศึกษา ภาคเหนือ
            </p>
        </div>

        {/* เรียกใช้ Component ปฏิทินที่เราสร้าง */}
        <CalendarView />
      </div>
    </main>
  )
}