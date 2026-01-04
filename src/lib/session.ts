// src/lib/session.ts
import { getIronSession } from 'iron-session'
import { cookies } from 'next/headers'

// กำหนด Type ของข้อมูลที่จะเก็บใน Session
export interface SessionData {
  user?: {
    id: string
    username: string
    firstName: string
    lastName: string
    role: string
    isLoggedIn: boolean
  }
}

// ตั้งค่า Session Options
export const sessionOptions = {
  password: 'complex_password_at_least_32_characters_long', // ในของจริงควรเก็บใน .env
  cookieName: 'tunorth-brms-session',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production', // ใช้ HTTPS ใน Production
  },
}

// ฟังก์ชันสำหรับเรียกใช้ Session
export async function getSession() {
  const cookieStore = await cookies()
  return getIronSession<SessionData>(cookieStore, sessionOptions)
}