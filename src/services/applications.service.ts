import { ref, push, get, update, query, orderByChild, equalTo } from "firebase/database"
import { rtdb } from "@/lib/firebase"

export interface Application {
  id?: string
  animalId: string
  animalName: string
  animalImage: string
  fullName: string
  email: string
  phone: string
  address: string
  experience: string
  reason: string
  date: string
  status: string
  userId: string
}

export async function createApplication(data: Omit<Application, "id">): Promise<string> {
  const result = await push(ref(rtdb, "applications"), data)
  return result.key!
}

export async function fetchUserApplications(userId: string): Promise<Application[]> {
  const snapshot = await get(
    query(ref(rtdb, "applications"), orderByChild("userId"), equalTo(userId))
  )
  if (!snapshot.exists()) return []
  const data = snapshot.val() as Record<string, Application>
  return Object.entries(data)
    .map(([key, val]) => ({ ...val, id: key }))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export async function fetchAllApplications(): Promise<Application[]> {
  const snapshot = await get(ref(rtdb, "applications"))
  if (!snapshot.exists()) return []
  const data = snapshot.val() as Record<string, Application>
  return Object.entries(data)
    .map(([key, val]) => ({ ...val, id: key }))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export async function updateApplicationStatus(id: string, status: string): Promise<void> {
  await update(ref(rtdb, `applications/${id}`), { status })
}
