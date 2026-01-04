// src/app/_actions/admin-actions.ts
'use server'

import { getSession } from "@/lib/session"
import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { sendTelegramNotification } from "@/lib/telegram"
import { format } from "date-fns"
import { th } from "date-fns/locale"

export async function updateBookingStatus(bookingId: string, status: 'approved' | 'rejected') {
  // 1. ตรวจสอบสิทธิ์ (Security Check)
  const session = await getSession()
  if (!session.user || session.user.role !== 'admin') {
    return { success: false, error: "Unauthorized access" }
  }

  try {
    // 2. อัปเดตสถานะใน Database
    const booking = await prisma.booking.update({
      where: { id: bookingId },
      data: { 
        status: status,
        adminId: session.user.id // เก็บว่าใครเป็นคนกดอนุมัติ
      },
      include: { 
        room: true, 
        user: true 
      }
    })

    // 3. ส่งแจ้งเตือน Telegram (ถ้าอนุมัติ)
    // สร้างข้อความตามสถานะ
    let statusText = ""
    let icon = ""
    
    if (status === 'approved') {
        statusText = "✅ อนุมัติเรียบร้อย"
        icon = "🟢"
    } else {
        statusText = "❌ ไม่ได้รับการอนุมัติ"
        icon = "🔴"
    }

    const msg = `
${icon} <b>แจ้งผลการจองห้องประชุม</b>
---------------------------
เรียนคุณ ${booking.user.firstName}
รายการจอง: <b>${booking.subject}</b>
ห้อง: ${booking.room.name}
วันที่: ${format(booking.startTime, 'd MMM yy', { locale: th })}
เวลา: ${format(booking.startTime, 'HH:mm')} - ${format(booking.endTime, 'HH:mm')}

<b>ผลการพิจารณา:</b> ${statusText}
    `
    
    sendTelegramNotification(msg)
    // -----------------------------------------------

    revalidatePath('/dashboard/admin')
    revalidatePath('/dashboard')
    revalidatePath('/')

    return { success: true, message: `สถานะอัปเดตเป็น ${status} เรียบร้อย` }

  } catch (error) {
    console.error(error)
    return { success: false, error: "เกิดข้อผิดพลาดในการอัปเดต" }
  }
}