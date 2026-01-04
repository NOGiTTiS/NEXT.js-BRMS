// src/app/dashboard/booking/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "sonner"
import { getBookingOptions, createBooking } from '@/app/_actions/booking-actions'

export default function BookingPage() {
  const router = useRouter()
  const [rooms, setRooms] = useState<any[]>([])
  const [equipments, setEquipments] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  // ดึงข้อมูลห้องและอุปกรณ์เมื่อเข้าหน้าเว็บ
  useEffect(() => {
    getBookingOptions().then((data) => {
      setRooms(data.rooms)
      setEquipments(data.equipments)
    })
  }, [])

  // จัดการ Submit Form
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    
    const formData = new FormData(event.currentTarget)
    const result = await createBooking(null, formData) // เรียก Server Action

    if (result.success) {
      toast.success(result.message)
      router.push('/dashboard') // จองเสร็จกลับไปหน้า Dashboard
    } else {
      toast.error(result.error)
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">จองห้องประชุมใหม่</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* หัวข้อการประชุม */}
            <div className="space-y-2">
              <Label htmlFor="subject">หัวข้อการประชุม *</Label>
              <Input id="subject" name="subject" placeholder="เช่น ประชุมกลุ่มสาระวิทย์ฯ" required />
            </div>

            <div className="grid grid-cols-2 gap-4">
                {/* แผนก */}
                <div className="space-y-2">
                    <Label htmlFor="department">กลุ่มสาระ/หน่วยงาน *</Label>
                    <Input id="department" name="department" required />
                </div>
                {/* จำนวนคน */}
                <div className="space-y-2">
                    <Label htmlFor="attendees">จำนวนผู้เข้าร่วม (คน) *</Label>
                    <Input id="attendees" name="attendees" type="number" min="1" required />
                </div>
            </div>

            {/* เลือกห้อง */}
            <div className="space-y-2">
              <Label htmlFor="roomId">เลือกห้องประชุม *</Label>
              <Select name="roomId" required>
                <SelectTrigger>
                  <SelectValue placeholder="เลือกห้อง..." />
                </SelectTrigger>
                <SelectContent>
                  {rooms.map((room) => (
                    <SelectItem key={room.id} value={room.id}>
                      {room.name} (รองรับ {room.capacity} คน)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* วันเวลา */}
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="startTime">วัน-เวลา เริ่มต้น *</Label>
                    <Input 
                        id="startTime" 
                        name="startTime" 
                        type="datetime-local" 
                        required 
                        className="block w-full"
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="endTime">วัน-เวลา สิ้นสุด *</Label>
                    <Input 
                        id="endTime" 
                        name="endTime" 
                        type="datetime-local" 
                        required 
                        className="block w-full"
                    />
                </div>
            </div>

            {/* เลือกอุปกรณ์ (Checkbox) */}
            <div className="space-y-3 border p-4 rounded-md bg-slate-50">
                <Label>อุปกรณ์ที่ต้องการใช้งาน</Label>
                <div className="grid grid-cols-2 gap-2">
                    {equipments.map((eq) => (
                        <div key={eq.id} className="flex items-center space-x-2">
                            <Checkbox id={eq.id} name="equipments" value={eq.id} />
                            <label htmlFor={eq.id} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                {eq.name}
                            </label>
                        </div>
                    ))}
                </div>
            </div>

            {/* หมายเหตุ */}
            <div className="space-y-2">
              <Label htmlFor="note">หมายเหตุเพิ่มเติม</Label>
              <Textarea id="note" name="note" placeholder="เช่น ขอเปิดแอร์ก่อน 15 นาที, เตรียมน้ำดื่ม" />
            </div>

            <Button type="submit" className="w-full bg-pink-600 hover:bg-pink-700" disabled={loading}>
              {loading ? "กำลังบันทึก..." : "ยืนยันการจอง"}
            </Button>

          </form>
        </CardContent>
      </Card>
    </div>
  )
}