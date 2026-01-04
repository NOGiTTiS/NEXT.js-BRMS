// src/app/_actions/booking-actions.ts
'use server'

import prisma from '@/lib/prisma'
import { getSession } from '@/lib/session'
import { startOfMonth, endOfMonth } from 'date-fns'
import { revalidatePath } from 'next/cache'
import { sendTelegramNotification } from '@/lib/telegram' // <--- เพิ่ม import
import { format } from 'date-fns' // <--- เพิ่ม import
import { th } from 'date-fns/locale' // <--- เพิ่ม import

export async function getMonthlyBookings(date: Date) {
  const startDate = startOfMonth(date)
  const endDate = endOfMonth(date)

  try {
    const bookings = await prisma.booking.findMany({
      where: {
        startTime: {
          gte: startDate, // มากกว่าหรือเท่ากับวันต้นเดือน
          lte: endDate,   // น้อยกว่าหรือเท่ากับวันสิ้นเดือน
        },
        status: 'approved' // ดึงเฉพาะที่อนุมัติแล้วมาโชว์
      },
      include: {
        room: true,      // ดึงข้อมูลห้องมาด้วย (เพื่อเอาสีและชื่อห้อง)
        user: {          // ดึงชื่อคนจอง (เฉพาะชื่อต้น)
          select: { firstName: true, lastName: true }
        }
      },
      orderBy: {
        startTime: 'asc'
      }
    })
    return { success: true, data: bookings }
  } catch (error) {
    console.error('Error fetching bookings:', error)
    return { success: false, error: 'Failed to fetch bookings' }
  }
}

// 1. ฟังก์ชันดึงข้อมูล Master Data (ห้อง, อุปกรณ์)
export async function getBookingOptions() {
  const rooms = await prisma.room.findMany({ orderBy: { name: 'asc' } })
  const equipments = await prisma.equipment.findMany({ orderBy: { name: 'asc' } })
  return { rooms, equipments }
}

// 2. ฟังก์ชันสร้างการจองใหม่ (Create Booking)
export async function createBooking(prevState: any, formData: FormData) {
  const session = await getSession()
  if (!session.user) return { success: false, error: "Unauthorized" }

  // รับค่าจาก Form
  const subject = formData.get('subject') as string
  const department = formData.get('department') as string
  const roomId = formData.get('roomId') as string
  const attendees = parseInt(formData.get('attendees') as string)
  const startTimeStr = formData.get('startTime') as string
  const endTimeStr = formData.get('endTime') as string
  const equipmentIds = formData.getAll('equipments') as string[] // รับเป็น Array
  const note = formData.get('note') as string

  // แปลง String เป็น Date Object
  const start = new Date(startTimeStr)
  const end = new Date(endTimeStr)

  // Validation Basic
  if (start >= end) {
    return { success: false, error: "เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มต้น" }
  }

  try {
    // Check Collision: ตรวจสอบว่ามีใครจองห้องนั้น ในเวลานั้นไปแล้วหรือยัง?
    // สูตร: (StartA < EndB) และ (EndA > StartB)
    const collision = await prisma.booking.findFirst({
        where: {
            roomId: roomId,
            status: { not: 'rejected' }, // ไม่นับรายการที่โดนปฏิเสธ
            AND: [
                { startTime: { lt: end } },
                { endTime: { gt: start } }
            ]
        }
    })

    if (collision) {
        return { success: false, error: `ห้องไม่ว่างในช่วงเวลาดังกล่าว (ชนกับรายการ: ${collision.subject})` }
    }

    // Save to DB
    const newBooking = await prisma.booking.create({
        data: {
            userId: session.user.id,
            roomId,
            subject,
            department,
            startTime: start,
            endTime: end,
            attendees,
            note,
            status: 'pending', // จองแล้วต้องรอแอดมินอนุมัติ
            // การบันทึก Many-to-Many (Equipments)
            equipments: {
                create: equipmentIds.map((id) => ({
                    equipmentId: id
                }))
            }
        },
        include: { room: true, user: true }
    })

    // --- ส่วนที่เพิ่ม: ส่งแจ้งเตือนหา Admin ---
    const msg = `
    🆕 <b>มีคำขอจองห้องประชุมใหม่!</b>
    ---------------------------
    <b>หัวข้อ:</b> ${newBooking.subject}
    <b>หน่วยงาน:</b> ${newBooking.department}
    <b>ผู้จอง:</b> ${newBooking.user.firstName} ${newBooking.user.lastName}
    <b>ห้อง:</b> ${newBooking.room.name}
    <b>เวลา:</b> ${format(start, 'd MMM yy HH:mm', { locale: th })} - ${format(end, 'HH:mm')}
    <b>สถานะ:</b> 🟡 รออนุมัติ
    `
    // ส่งแบบไม่ต้องรอ (Fire and forget)
    sendTelegramNotification(msg)
    // ------------------------------------

    revalidatePath('/dashboard') // สั่งให้หน้า Dashboard โหลดข้อมูลใหม่
    revalidatePath('/') // สั่งให้หน้าปฏิทินโหลดข้อมูลใหม่
    return { success: true, message: "ส่งคำขอจองสำเร็จ รอการอนุมัติจากแอดมิน" }

  } catch (error) {
    console.error(error)
    return { success: false, error: "เกิดข้อผิดพลาดในการบันทึกข้อมูล" }
  }
}