// src/app/dashboard/admin/page.tsx
import { getSession } from "@/lib/session"
import { redirect } from "next/navigation"
import prisma from "@/lib/prisma"
import { format } from "date-fns"
import { th } from "date-fns/locale"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import ActionButtons from "@/app/_actions/action-buttons" // เดี๋ยวเราสร้างไฟล์นี้แยกเพื่อความสะอาด

export default async function AdminDashboard() {
  const session = await getSession()

  // Double Check Security
  if (session.user?.role !== 'admin') {
    redirect('/dashboard')
  }

  // ดึงรายการที่รออนุมัติ (Pending)
  const pendingBookings = await prisma.booking.findMany({
    where: { status: 'pending' },
    include: { room: true, user: true },
    orderBy: { createdAt: 'asc' } // มาก่อนได้ก่อน
  })

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-slate-800">จัดการคำขอจองห้องประชุม</h1>
      
      <Card>
        <CardHeader>
            <CardTitle>รายการรออนุมัติ ({pendingBookings.length})</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="relative w-full overflow-auto">
                <table className="w-full caption-bottom text-sm text-left">
                    <thead className="bg-slate-50 border-b">
                        <tr>
                            <th className="p-4 font-medium">ผู้จอง</th>
                            <th className="p-4 font-medium">หัวข้อ/แผนก</th>
                            <th className="p-4 font-medium">ห้อง</th>
                            <th className="p-4 font-medium">วัน-เวลา</th>
                            <th className="p-4 font-medium text-center">จัดการ</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pendingBookings.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="p-8 text-center text-slate-500">
                                    ไม่มีรายการรออนุมัติ 🎉
                                </td>
                            </tr>
                        ) : pendingBookings.map((booking) => (
                            <tr key={booking.id} className="border-b hover:bg-slate-50">
                                <td className="p-4">
                                    <div className="font-medium">{booking.user.firstName} {booking.user.lastName}</div>
                                    <div className="text-xs text-slate-500">{booking.phone}</div>
                                </td>
                                <td className="p-4">
                                    <div className="font-medium">{booking.subject}</div>
                                    <div className="text-xs text-slate-500">{booking.department}</div>
                                    <div className="text-xs text-slate-400 mt-1">ผู้ร่วม: {booking.attendees} คน</div>
                                </td>
                                <td className="p-4">
                                    <span className="px-2 py-1 rounded bg-slate-100 text-xs">
                                        {booking.room.name}
                                    </span>
                                </td>
                                <td className="p-4">
                                    <div className="text-blue-600 font-medium">
                                        {format(booking.startTime, 'd MMM yy', { locale: th })}
                                    </div>
                                    <div className="text-xs text-slate-500">
                                        {format(booking.startTime, 'HH:mm')} - {format(booking.endTime, 'HH:mm')}
                                    </div>
                                </td>
                                <td className="p-4 text-center">
                                    {/* แยกปุ่มกดไปไว้อีก Component เพื่อให้จัดการ Loading State ได้ง่าย */}
                                    <ActionButtons bookingId={booking.id} />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </CardContent>
      </Card>
    </div>
  )
}