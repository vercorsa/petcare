import { ref, get, child, push, update, remove } from "firebase/database"
import { rtdb } from "@/lib/firebase"
import type { Animal } from "@/types/Animal"

export async function fetchAnimals(): Promise<Animal[]> {
  const snapshot = await get(child(ref(rtdb), "animals"))
  if (!snapshot.exists()) return []
  const data = snapshot.val() as Record<string, Animal>
  return Object.entries(data).map(([key, val]) => ({ ...val, id: key }))
}

export async function fetchAnimalById(id: string): Promise<Animal | null> {
  const snapshot = await get(child(ref(rtdb), `animals/${id}`))
  if (!snapshot.exists()) return null
  return snapshot.val() as Animal
}

export async function createAnimal(data: Omit<Animal, "id">): Promise<string> {
  const result = await push(ref(rtdb, "animals"), data)
  return result.key!
}

export async function updateAnimal(id: string, data: Partial<Omit<Animal, "id">>): Promise<void> {
  await update(ref(rtdb, `animals/${id}`), data)
}

export async function deleteAnimal(id: string): Promise<void> {
  await remove(ref(rtdb, `animals/${id}`))
}