import { ref, push, get, update } from "firebase/database"
import { rtdb } from "@/lib/firebase"
import type { AnimalSubmission } from "@/types/AnimalSubmission"

export async function createSubmission(data: Omit<AnimalSubmission, "id">): Promise<string> {
  const result = await push(ref(rtdb, "submissions"), data)
  return result.key!
}

export async function fetchAllSubmissions(): Promise<AnimalSubmission[]> {
  const snapshot = await get(ref(rtdb, "submissions"))
  if (!snapshot.exists()) return []
  const data = snapshot.val() as Record<string, AnimalSubmission>
  return Object.entries(data)
    .map(([key, val]) => ({ ...val, id: key }))
    .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
}

export async function updateSubmissionStatus(id: string, status: AnimalSubmission["status"]): Promise<void> {
  await update(ref(rtdb, `submissions/${id}`), { status })
}