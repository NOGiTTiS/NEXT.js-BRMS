'use server'

import prisma from '@/lib/prisma'
import { getSession } from '@/lib/session'

// 1. ดึงข้อมูลสรุป (Stats Cards)
export async function getDashboardStats() {
  const session = await getSession()
  if (session.user?.role !== 'admin') return null

  const totalBookings = await prisma.booking.count()
  const pendingBookings = await prisma.booking.count({ where: { status: 'pending' } })
  const totalRooms = await prisma.room.count()
  const totalUsers = await prisma.user.count()

  return { totalBookings, pendingBookings, totalRooms, totalUsers }
}

// 2. ดึงข้อมูลกราฟรายเดือน (Yearly Booking Stats)
export async function getMonthlyStats() {
  const currentYear = new Date().getFullYear()
  const startDate = new Date(currentYear, 0, 1)
  const endDate = new Date(currentYear, 11, 31)

  const bookings = await prisma.booking.findMany({
    where: {
      startTime: {
        gte: startDate,
        lte: endDate
      }
    },
    select: { startTime: true }
  })

  // Group ข้อมูลตามเดือน (0-11)
  const monthlyCounts = new Array(12).fill(0)
  bookings.forEach(b => {
    const month = b.startTime.getMonth()
    monthlyCounts[month]++
  })

  // แปลง Format ให้ Recharts ใช้ได้
  const months = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."]
  return months.map((name, index) => ({
    name,
    total: monthlyCounts[index]
  }))
}

// 3. Action สำหรับจัดการห้อง (ลบห้อง)
export async function deleteRoom(roomId: string) {
    const session = await getSession()
    if (session.user?.role !== 'admin') return { success: false, error: 'Unauthorized' }

    try {
        await prisma.room.delete({ where: { id: roomId } })
        return { success: true }
    } catch (error) {
        return { success: false, error: 'ไม่สามารถลบได้ เนื่องจากมีการจองค้างอยู่' }
    }
}