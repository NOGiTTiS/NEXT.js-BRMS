import { PrismaClient } from '@prisma/client'

// เทคนิคนี้ป้องกันการสร้าง connection ใหม่ซ้ำๆ เวลาเราแก้โค้ด (Hot Reload)
const prismaClientSingleton = () => {
  return new PrismaClient()
}

// ประกาศ Type สำหรับ global variable
declare global {
  var prisma: undefined | ReturnType<typeof prismaClientSingleton>
}

// ถ้ามี connection อยู่แล้วให้ใช้ตัวเดิม ถ้าไม่มีให้สร้างใหม่
const prisma = globalThis.prisma ?? prismaClientSingleton()

export default prisma

if (process.env.NODE_ENV !== 'production') {
  globalThis.prisma = prisma
}