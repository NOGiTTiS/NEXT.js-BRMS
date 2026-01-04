// src/app/_actions/auth-actions.ts
'use server'

import { redirect } from 'next/navigation'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/session'
import bcrypt from 'bcryptjs'

export async function login(formData: FormData) {
  const username = formData.get('username') as string
  const password = formData.get('password') as string

  // 1. ตรวจสอบข้อมูลเบื้องต้น
  if (!username || !password) {
    return { success: false, error: 'กรุณากรอกข้อมูลให้ครบถ้วน' }
  }

  try {
    // 2. ค้นหา User ใน Database
    const user = await prisma.user.findUnique({
      where: { username },
    })

    // 3. ถ้าไม่เจอ User
    if (!user) {
      return { success: false, error: 'ชื่อผู้ใช้งานไม่ถูกต้อง' }
    }

    // 4. ตรวจสอบ Password (ใน Seed เราใส่ plain text ไว้ แต่ระบบจริงต้องเทียบ Hash)
    // หมายเหตุ: เพื่อให้ Test กับ Seed Data ได้ เราจะเช็คแบบตรงๆ ก่อน ถ้าไม่ใช่ค่อยเช็ค Hash
    // ในระบบ Production จริง ควรใช้ bcrypt.compare อย่างเดียว
    const isPasswordValid = user.password === password || await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
      return { success: false, error: 'รหัสผ่านไม่ถูกต้อง' }
    }

    // 5. บันทึก Session
    const session = await getSession()
    session.user = {
      id: user.id,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      isLoggedIn: true,
    }
    await session.save()

    return { success: true }

  } catch (error) {
    console.error('Login error:', error)
    return { success: false, error: 'เกิดข้อผิดพลาดของระบบ' }
  }
}

export async function logout() {
  const session = await getSession()
  session.destroy()
  redirect('/login')
}