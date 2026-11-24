import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth"
import { ref, set } from "firebase/database"
import { auth, rtdb } from "@/lib/firebase"

interface RegisterData {
  name: string
  phone: string
  address: string
}

export async function registerUser(email: string, password: string, data: RegisterData) {
  const credential = await createUserWithEmailAndPassword(auth, email, password)
  await set(ref(rtdb, `users/${credential.user.uid}`), {
    name: data.name.trim(),
    email: email.trim().toLowerCase(),
    phone: data.phone.trim(),
    address: data.address.trim(),
    createdAt: new Date().toISOString(),
  })
  return credential.user
}

export async function loginUser(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email, password)
}

export async function logoutUser() {
  localStorage.removeItem("petcareAdminSession")
  return signOut(auth)
}
