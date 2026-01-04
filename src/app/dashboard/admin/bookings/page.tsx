import prisma from "@/lib/prisma"
import { format } from "date-fns"
import { th } from "date-fns/locale"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

function StatusBadge({ status }: { status: string }) {
    const styles: any = {
        pending: "bg-yellow-500",
        approved: "bg-green-500",
        rejected: "bg-red-500",
        cancelled: "bg-gray-500",
    }
    return <Badge className={styles[status] || "bg-gray-500"}>{status}</Badge>
}

export default async function AllBookingsPage() {
  const bookings = await prisma.booking.findMany({
    include: { room: true, user: true },
    orderBy: { startTime: 'desc' } // เรียงจากใหม่ไปเก่า
  })

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-slate-800">จัดการการจองทั้งหมด</h1>

      <Card>
        <CardHeader>
            <CardTitle>รายการ ({bookings.length})</CardTitle>
        </CardHeader>
        <CardContent>
             <div className="relative w-full overflow-auto">
                <table className="w-full caption-bottom text-sm text-left">
                    <thead className="bg-slate-50 border-b">
                        <tr>
                            <th className="p-4 font-medium">วันที่จอง</th>
                            <th className="p-4 font-medium">ผู้จอง</th>
                            <th className="p-4 font-medium">ห้อง</th>
                            <th className="p-4 font-medium">หัวข้อ</th>
                            <th className="p-4 font-medium">เวลา</th>
                            <th className="p-4 font-medium">สถานะ</th>
                            <th className="p-4 font-medium text-right">จัดการ</th>
                        </tr>
                    </thead>
                    <tbody>
                        {bookings.map((b) => (
                            <tr key={b.id} className="border-b hover:bg-slate-50">
                                <td className="p-4 text-slate-500">{format(b.createdAt, 'dd/MM/yy', { locale: th })}</td>
                                <td className="p-4 font-medium">
                                    {b.user.firstName} <br/> 
                                    <span className="text-xs text-slate-400">{b.department}</span>
                                </td>
                                <td className="p-4">{b.room.name}</td>
                                <td className="p-4">{b.subject}</td>
                                <td className="p-4">
                                    {format(b.startTime, 'd MMM yy', { locale: th })} <br/>
                                    <span className="text-xs text-slate-500">
                                        {format(b.startTime, 'HH:mm')} - {format(b.endTime, 'HH:mm')}
                                    </span>
                                </td>
                                <td className="p-4"><StatusBadge status={b.status} /></td>
                                <td className="p-4 text-right">
                                    {/* ใส่ปุ่ม Edit / Cancel ตามต้องการ */}
                                    <span className="text-xs text-blue-600 cursor-pointer hover:underline">รายละเอียด</span>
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