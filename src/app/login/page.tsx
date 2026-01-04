// src/app/login/page.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "sonner" // เรียกใช้ Sonner ที่เพิ่งลงไป
import { login } from '@/app/_actions/auth-actions' // เดี๋ยวเราจะสร้างไฟล์นี้

export default function LoginPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    
    // เรียก Server Action เพื่อ Login
    const result = await login(formData)

    if (result.success) {
      toast.success("เข้าสู่ระบบสำเร็จ")
      router.push('/dashboard') // ถ้าผ่านให้ไปหน้า Dashboard
    } else {
      toast.error(result.error)
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center text-pink-700">TUNorth BRMS</CardTitle>
          <CardDescription className="text-center">
            ระบบจองห้องประชุม โรงเรียนเตรียมอุดมศึกษา ภาคเหนือ
          </CardDescription>
        </CardHeader>
        <form action={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">ชื่อผู้ใช้งาน (Username)</Label>
              <Input id="username" name="username" placeholder="เช่น krusitti" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">รหัสผ่าน</Label>
              <Input id="password" name="password" type="password" required />
            </div>
          </CardContent>
          <CardFooter>
            <Button className="w-full bg-pink-600 hover:bg-pink-700" type="submit" disabled={loading}>
              {loading ? "กำลังตรวจสอบ..." : "เข้าสู่ระบบ"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}