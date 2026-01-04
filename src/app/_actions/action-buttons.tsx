// src/app/dashboard/admin/action-buttons.tsx
'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Check, X } from "lucide-react"
import { toast } from "sonner"
import { updateBookingStatus } from "@/app/_actions/admin-actions"

export default function ActionButtons({ bookingId }: { bookingId: string }) {
  const [loading, setLoading] = useState(false)

  const handleAction = async (status: 'approved' | 'rejected') => {
    setLoading(true)
    const result = await updateBookingStatus(bookingId, status)
    
    if (result.success) {
      toast.success(result.message)
    } else {
      toast.error(result.error)
    }
    setLoading(false)
  }

  return (
    <div className="flex justify-center gap-2">
      <Button 
        size="sm" 
        className="bg-green-600 hover:bg-green-700 h-8 w-8 p-0"
        onClick={() => handleAction('approved')}
        disabled={loading}
        title="อนุมัติ"
      >
        <Check className="h-4 w-4" />
      </Button>
      
      <Button 
        size="sm" 
        variant="destructive"
        className="h-8 w-8 p-0"
        onClick={() => handleAction('rejected')}
        disabled={loading}
        title="ไม่อนุมัติ"
      >
        <X className="h-4 w-4" />
      </Button>
    </div>
  )
}