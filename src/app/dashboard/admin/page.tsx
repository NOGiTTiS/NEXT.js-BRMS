// src/app/dashboard/admin/page.tsx
import { getDashboardStats, getMonthlyStats } from '@/app/_actions/dashboard-actions'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, CalendarCheck, Clock, DoorOpen } from 'lucide-react'
import OverviewChart from './overview-chart' // แยก Client Component

export default async function AdminDashboard() {
  const stats = await getDashboardStats()
  const graphData = await getMonthlyStats()

  if (!stats) return <div>Access Denied</div>

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-slate-800">ภาพรวมระบบ (Dashboard)</h1>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">การจองทั้งหมด</CardTitle>
                <CalendarCheck className="h-4 w-4 text-pink-600" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-pink-600">{stats.totalBookings}</div>
                <p className="text-xs text-muted-foreground">รายการ</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">รออนุมัติ</CardTitle>
                <Clock className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-yellow-600">{stats.pendingBookings}</div>
                <p className="text-xs text-muted-foreground">รายการ</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">ห้องทั้งหมด</CardTitle>
                <DoorOpen className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-blue-600">{stats.totalRooms}</div>
                <p className="text-xs text-muted-foreground">ห้อง</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">ผู้ใช้ทั้งหมด</CardTitle>
                <Users className="h-4 w-4 text-slate-600" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-slate-600">{stats.totalUsers}</div>
                <p className="text-xs text-muted-foreground">คน</p>
            </CardContent>
        </Card>
      </div>

      {/* Chart */}
      <Card className="col-span-4">
        <CardHeader>
            <CardTitle>ยอดการจองรายเดือน (ปีปัจจุบัน)</CardTitle>
        </CardHeader>
        <CardContent className="pl-2">
            <OverviewChart data={graphData} />
        </CardContent>
      </Card>
    </div>
  )
}