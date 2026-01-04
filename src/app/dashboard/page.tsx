// src/app/dashboard/page.tsx (แก้ทับไฟล์เดิม)
import { getSession } from '@/lib/session'
import prisma from '@/lib/prisma'
import { format } from 'date-fns'
import { th } from 'date-fns/locale'
import { Badge } from "@/components/ui/badge"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"

// สร้าง Badge สวยๆ ตามสถานะ
function StatusBadge({ status }: { status: string }) {
    const styles = {
        pending: "bg-yellow-500 hover:bg-yellow-600",
        approved: "bg-green-500 hover:bg-green-600",
        rejected: "bg-red-500 hover:bg-red-600",
        cancelled: "bg-gray-500 hover:bg-gray-600",
    }
    const labels = {
        pending: "รออนุมัติ",
        approved: "อนุมัติแล้ว",
        rejected: "ไม่อนุมัติ",
        cancelled: "ยกเลิก",
    }
    return <Badge className={styles[status as keyof typeof styles]}>{labels[status as keyof typeof labels]}</Badge>
}

export default async function DashboardPage() {
  const session = await getSession()
  
  // ดึงรายการจองของ User คนนี้ (เรียงจากใหม่ไปเก่า)
  const myBookings = await prisma.booking.findMany({
    where: { userId: session.user?.id },
    include: { room: true },
    orderBy: { createdAt: 'desc' }
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
         <h1 className="text-3xl font-bold text-slate-800">แผงควบคุม</h1>
         <span className="text-slate-500">สวัสดี, คุณ{session.user?.firstName}</span>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">การจองทั้งหมด</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{myBookings.length}</div>
            </CardContent>
        </Card>
        {/* คุณสามารถเพิ่ม Card สรุปอื่นๆ ได้ที่นี่ */}
      </div>

      <Card>
        <CardHeader>
            <CardTitle>ประวัติการจองของคุณ</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="relative w-full overflow-auto">
                <table className="w-full caption-bottom text-sm text-left">
                    <thead className="[&_tr]:border-b">
                        <tr className="border-b transition-colors hover:bg-slate-100/50 data-[state=selected]:bg-slate-100">
                            <th className="h-12 px-4 align-middle font-medium text-slate-500">หัวข้อ</th>
                            <th className="h-12 px-4 align-middle font-medium text-slate-500">ห้อง</th>
                            <th className="h-12 px-4 align-middle font-medium text-slate-500">เวลาเริ่ม</th>
                            <th className="h-12 px-4 align-middle font-medium text-slate-500">เวลาสิ้นสุด</th>
                            <th className="h-12 px-4 align-middle font-medium text-slate-500">สถานะ</th>
                        </tr>
                    </thead>
                    <tbody className="[&_tr:last-child]:border-0">
                        {myBookings.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="p-4 text-center text-slate-500">ไม่พบประวัติการจอง</td>
                            </tr>
                        ) : myBookings.map((booking) => (
                            <tr key={booking.id} className="border-b transition-colors hover:bg-slate-100/50">
                                <td className="p-4 align-middle font-medium">{booking.subject}</td>
                                <td className="p-4 align-middle">{booking.room.name}</td>
                                <td className="p-4 align-middle">{format(booking.startTime, 'd MMM yy HH:mm', { locale: th })}</td>
                                <td className="p-4 align-middle">{format(booking.endTime, 'HH:mm', { locale: th })}</td>
                                <td className="p-4 align-middle">
                                    <StatusBadge status={booking.status} />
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