// prisma/seed.ts
import { PrismaClient, Role, BookingStatus } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed with new schema...')

  // Clear existing data (ลบข้อมูลเก่าก่อนเพื่อไม่ให้ซ้ำ)
  await prisma.bookingEquipment.deleteMany()
  await prisma.booking.deleteMany()
  await prisma.equipment.deleteMany()
  await prisma.room.deleteMany()
  await prisma.user.deleteMany()

  // 1. สร้าง Users
  const admin = await prisma.user.create({
    data: {
      username: 'admin',
      password: 'password123', // เดี๋ยวเราค่อยทำ Hash
      firstName: 'Admin',
      lastName: 'System',
      email: 'admin@tunorth.ac.th',
      role: Role.admin,
      phone: '0812345678'
    },
  })

  const teacher = await prisma.user.create({
    data: {
      username: 'krusitti',
      password: 'password123',
      firstName: 'Sitti',
      lastName: 'Teacher',
      email: 'sitti@tunorth.ac.th',
      role: Role.user,
      phone: '0899999999'
    },
  })

  // 2. สร้าง Rooms
  const room1 = await prisma.room.create({
    data: {
      name: 'ห้องประชุมดารารัศมี',
      capacity: 50,
      description: 'ห้องประชุมใหญ่ ชั้น 2',
      color: '#ef4444',
    },
  })

  const room2 = await prisma.room.create({
    data: {
      name: 'ห้องประชุมกาสะลอง',
      capacity: 10,
      description: 'ห้องประชุมกลุ่มสาระ',
      color: '#22c55e',
    },
  })

  // 3. สร้าง Equipments
  const mic = await prisma.equipment.create({ data: { name: 'ไมโครโฟนลอย' } })
  const projector = await prisma.equipment.create({ data: { name: 'โปรเจคเตอร์ 4K' } })

  // 4. สร้าง Booking
  const today = new Date()
  
  await prisma.booking.create({
    data: {
      subject: 'ประชุมวิชาการประจำเดือน',
      department: 'วิชาการ',
      attendees: 45,
      phone: '0812345678',
      startTime: new Date(today.setHours(9, 0, 0, 0)),
      endTime: new Date(today.setHours(12, 0, 0, 0)),
      userId: teacher.id,
      roomId: room1.id,
      status: BookingStatus.approved,
      note: 'ขอเปิดแอร์ก่อน 30 นาที',
      // เชื่อมอุปกรณ์
      equipments: {
        create: [
          { equipmentId: mic.id },
          { equipmentId: projector.id }
        ]
      }
    },
  })

  console.log('✅ Seeding finished.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })