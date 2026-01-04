'use client'

import { Button } from "@/components/ui/button"
import { Trash2 } from "lucide-react"
import { deleteRoom } from "@/app/_actions/dashboard-actions"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

export default function DeleteRoomButton({ roomId }: { roomId: string }) {
  const router = useRouter()
  
  const handleDelete = async () => {
    if(!confirm('ยืนยันที่จะลบห้องนี้?')) return

    const res = await deleteRoom(roomId)
    if(res.success) {
        toast.success("ลบห้องเรียบร้อย")
        router.refresh()
    } else {
        toast.error(res.error)
    }
  }

  return (
    <Button variant="destructive" size="sm" onClick={handleDelete}>
        <Trash2 className="w-4 h-4" />
    </Button>
  )
}