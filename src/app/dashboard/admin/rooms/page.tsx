import prisma from "@/lib/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PlusCircle, Trash2, Edit } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import DeleteRoomButton from "./delete-button" // แยกปุ่มลบ

export default async function RoomManagementPage() {
  const rooms = await prisma.room.findMany({ orderBy: { name: 'asc' } })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-800">จัดการห้องประชุม</h1>
        <Button className="bg-pink-600 hover:bg-pink-700 gap-2">
            <PlusCircle className="w-4 h-4" /> เพิ่มห้องใหม่
        </Button>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>รายชื่อห้องประชุมทั้งหมด ({rooms.length})</CardTitle>
        </CardHeader>
        <CardContent>
            <table className="w-full caption-bottom text-sm text-left">
                <thead className="bg-slate-50 border-b">
                    <tr>
                        <th className="p-4 font-medium">สี</th>
                        <th className="p-4 font-medium">ชื่อห้อง</th>
                        <th className="p-4 font-medium">ความจุ</th>
                        <th className="p-4 font-medium">รายละเอียด</th>
                        <th className="p-4 font-medium text-right">จัดการ</th>
                    </tr>
                </thead>
                <tbody>
                    {rooms.map((room) => (
                        <tr key={room.id} className="border-b hover:bg-slate-50">
                            <td className="p-4">
                                <div className="w-6 h-6 rounded-full shadow-sm border" style={{ backgroundColor: room.color }}></div>
                            </td>
                            <td className="p-4 font-medium">{room.name}</td>
                            <td className="p-4">{room.capacity} คน</td>
                            <td className="p-4 text-slate-500 truncate max-w-xs">{room.description}</td>
                            <td className="p-4 text-right flex justify-end gap-2">
                                <Button variant="outline" size="sm"><Edit className="w-4 h-4" /></Button>
                                <DeleteRoomButton roomId={room.id} />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </CardContent>
      </Card>
    </div>
  )
}