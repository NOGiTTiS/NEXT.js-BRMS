// src/components/calendar/CalendarView.tsx
'use client'

import React, { useState, useEffect } from 'react'
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths 
} from 'date-fns'
import { th } from 'date-fns/locale' // นำเข้าภาษาไทย
import { ChevronLeft, ChevronRight, Clock, MapPin, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogTrigger 
} from '@/components/ui/dialog'
import { getMonthlyBookings } from '@/app/_actions/booking-actions'

// กำหนด Type ของข้อมูลที่เราจะได้รับ
type BookingType = {
  id: String
  subject: String
  startTime: Date
  endTime: Date
  room: {
    name: String
    color: String
  }
  user: {
    firstName: String
    lastName: String
  }
}

export default function CalendarView() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [bookings, setBookings] = useState<any[]>([]) // ใช้ any ไปก่อนเพื่อให้ง่ายต่อการสอน
  const [isLoading, setIsLoading] = useState(false)

  // ฟังก์ชันดึงข้อมูลเมื่อเปลี่ยนเดือน
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true)
      const res = await getMonthlyBookings(currentDate)
      if (res.success) {
        setBookings(res.data || [])
      }
      setIsLoading(false)
    }
    fetchData()
  }, [currentDate])

  // คำนวณวันที่จะแสดงในปฏิทิน
  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(monthStart)
  const startDate = startOfWeek(monthStart, { weekStartsOn: 0 }) // เริ่มวันอาทิตย์
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 })

  const calendarDays = eachDayOfInterval({
    start: startDate,
    end: endDate,
  })

  // ฟังก์ชันเปลี่ยนเดือน
  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1))
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1))
  const goToToday = () => setCurrentDate(new Date())

  return (
    <div className="w-full max-w-7xl mx-auto p-4 bg-white rounded-xl shadow-sm border mt-6">
      {/* Header ส่วนหัวปฏิทิน */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            {format(currentDate, 'MMMM yyyy', { locale: th })}
          </h2>
          <p className="text-slate-500 text-sm">ตารางการใช้ห้องประชุม โรงเรียนเตรียมอุดมศึกษา ภาคเหนือ</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={prevMonth}><ChevronLeft className="h-4 w-4" /></Button>
          <Button variant="outline" onClick={goToToday}>วันนี้</Button>
          <Button variant="outline" size="icon" onClick={nextMonth}><ChevronRight className="h-4 w-4" /></Button>
        </div>
      </div>

      {/* Days Header (อา, จ, อ...) */}
      <div className="grid grid-cols-7 mb-2 text-center text-sm font-semibold text-slate-500">
        {['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].map((day) => (
          <div key={day} className="py-2">{day}</div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-px bg-slate-200 border border-slate-200 rounded-lg overflow-hidden">
        {calendarDays.map((day, dayIdx) => {
          // หา Booking ของวันนี้
          const dayBookings = bookings.filter(b => isSameDay(new Date(b.startTime), day))

          return (
            <div
              key={day.toString()}
              className={`min-h-[120px] bg-white p-2 relative group transition-colors hover:bg-slate-50
                ${!isSameMonth(day, monthStart) ? 'bg-slate-50 text-slate-400' : ''}
              `}
            >
              {/* วันที่ */}
              <div className={`text-right text-sm mb-1 ${isSameDay(day, new Date()) ? 'font-bold text-blue-600' : ''}`}>
                {format(day, 'd')}
              </div>

              {/* รายการจองในแต่ละวัน */}
              <div className="flex flex-col gap-1 overflow-y-auto max-h-[100px] scrollbar-hide">
                {dayBookings.map((booking: any) => (
                  <Dialog key={booking.id}>
                    <DialogTrigger asChild>
                      <button 
                        className="text-xs text-left px-2 py-1 rounded truncate w-full shadow-sm hover:opacity-80 transition-opacity"
                        style={{ 
                          backgroundColor: `${booking.room.color}20`, // สีจางๆ (Opacity 20%)
                          color: booking.room.color,
                          borderLeft: `3px solid ${booking.room.color}`
                        }}
                      >
                        {format(new Date(booking.startTime), 'HH:mm')} {booking.subject}
                      </button>
                    </DialogTrigger>
                    
                    {/* Popup รายละเอียดเมื่อกดคลิก */}
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>{booking.subject}</DialogTitle>
                        <DialogDescription>รายละเอียดการจอง</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 mt-2">
                        <div className="flex items-center gap-3">
                            <Clock className="w-5 h-5 text-slate-500" />
                            <div>
                                <p className="text-sm font-medium">เวลา</p>
                                <p className="text-sm text-slate-600">
                                    {format(new Date(booking.startTime), 'd MMM yy HH:mm', { locale: th })} - 
                                    {format(new Date(booking.endTime), 'HH:mm', { locale: th })}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <MapPin className="w-5 h-5 text-slate-500" />
                            <div>
                                <p className="text-sm font-medium">สถานที่</p>
                                <Badge variant="outline" style={{ borderColor: booking.room.color, color: booking.room.color }}>
                                    {booking.room.name}
                                </Badge>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <User className="w-5 h-5 text-slate-500" />
                            <div>
                                <p className="text-sm font-medium">ผู้จอง</p>
                                <p className="text-sm text-slate-600">
                                    {booking.user.firstName} {booking.user.lastName} ({booking.department})
                                </p>
                            </div>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                ))}
              </div>
            </div>
          )
        })}
      </div>
      
      {isLoading && (
        <div className="absolute inset-0 bg-white/50 flex items-center justify-center">
            Loading...
        </div>
      )}
    </div>
  )
}