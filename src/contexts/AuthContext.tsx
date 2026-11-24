import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { onAuthStateChanged, type User } from "firebase/auth"
import { ref, get } from "firebase/database"
import { auth, rtdb } from "@/lib/firebase"

export interface AuthUser {
  uid: string
  email: string
  name: string
  phone?: string
  address?: string
}

interface AuthContextType {
  user: AuthUser | null
  loading: boolean
}

const AuthContext = createContext<AuthContextType>({ user: null, loading: true })

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: User | null) => {
      if (firebaseUser) {
        const snapshot = await get(ref(rtdb, `users/${firebaseUser.uid}`))
        const data = snapshot.exists() ? snapshot.val() : null
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email ?? "",
          name: data?.name ?? firebaseUser.email ?? "",
          phone: data?.phone ?? "",
          address: data?.address ?? "",
        })
      } else {
        setUser(null)
      }
      setLoading(false)
    })
    return unsubscribe
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
