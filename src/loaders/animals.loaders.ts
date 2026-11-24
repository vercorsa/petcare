import { redirect, type LoaderFunctionArgs } from "react-router-dom"
import { fetchAnimals, fetchAnimalById } from "@/services/animals.rtdb"
import { fetchUserApplications } from "@/services/applications.service"
import { auth } from "@/lib/firebase"

function waitForAuth() {
  return new Promise<{ uid: string } | null>(resolve => {
    const unsubscribe = auth.onAuthStateChanged(user => {
      unsubscribe()
      resolve(user)
    })
  })
}

export async function homeLoader() {
  const animals = await fetchAnimals()
  return { animals }
}

export async function animalDetailsLoader({ params }: LoaderFunctionArgs) {
  const id = params.id
  if (!id) throw new Response("Not Found", { status: 404 })
  const animal = await fetchAnimalById(id)
  if (!animal) throw new Response("Not Found", { status: 404 })
  return { animal }
}

export async function adoptionLoader({ params }: LoaderFunctionArgs) {
  const user = await waitForAuth()
  if (!user) return redirect(`/login?from=/adotar/${params.id}`)
  const id = params.id
  if (!id) throw new Response("Not Found", { status: 404 })
  const animal = await fetchAnimalById(id)
  if (!animal) throw new Response("Not Found", { status: 404 })
  return { animal }
}

export async function candidaturasLoader() {
  const user = await waitForAuth()
  if (!user) return redirect("/login?from=/candidaturas")
  const applications = await fetchUserApplications(user.uid)
  return { applications }
}

export async function submeterAnimalLoader() {
  const user = await waitForAuth()
  if (!user) return redirect("/login?from=/submeter-animal")
  return null
}
