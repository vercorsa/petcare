import { Navigate, Outlet } from "react-router-dom"
import { auth } from "@/lib/firebase"

function readAdminSession(): { uid: string; expiresAt: number } | null {
  try {
    const raw = localStorage.getItem("petcareAdminSession")
    if (!raw) return null
    // support legacy plain-string UID stored before session expiry was added
    if (!raw.startsWith("{")) return { uid: raw, expiresAt: Infinity }
    return JSON.parse(raw) as { uid: string; expiresAt: number }
  } catch {
    return null
  }
}

export function AdminGuard() {
  const session = readAdminSession()
  const currentUser = auth.currentUser

  if (!session || !currentUser || currentUser.uid !== session.uid || Date.now() > session.expiresAt) {
    localStorage.removeItem("petcareAdminSession")
    return <Navigate to="/admin" replace />
  }

  return <Outlet />
}
