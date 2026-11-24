import { ref, push, update, get } from "firebase/database"
import { rtdb } from "@/lib/firebase"
import type { Notification } from "@/types/Notification"

export async function createNotification(data: Omit<Notification, "id">): Promise<string> {
  const result = await push(ref(rtdb, `notifications/${data.userId}`), data)
  return result.key!
}

export async function fetchUserNotifications(userId: string): Promise<Notification[]> {
  const snapshot = await get(ref(rtdb, `notifications/${userId}`))
  if (!snapshot.exists()) return []
  const data = snapshot.val() as Record<string, Notification>
  return Object.entries(data)
    .map(([key, val]) => ({ ...val, id: key }))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export async function markNotificationRead(userId: string, notifId: string): Promise<void> {
  await update(ref(rtdb, `notifications/${userId}/${notifId}`), { read: true })
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  const snapshot = await get(ref(rtdb, `notifications/${userId}`))
  if (!snapshot.exists()) return
  const updates: Record<string, boolean> = {}
  Object.keys(snapshot.val()).forEach(key => {
    updates[`notifications/${userId}/${key}/read`] = true
  })
  await update(ref(rtdb), updates)
}