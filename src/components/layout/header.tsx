import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Shield, FileText, LogOut, User, PawPrint, Bell } from "lucide-react"
import { ref, onValue } from "firebase/database"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { PawHeartLogo } from "@/components/common/PawHeartLogo"
import { useAuth } from "@/contexts/AuthContext"
import { logoutUser } from "@/services/auth.service"
import { rtdb } from "@/lib/firebase"
import { markNotificationRead, markAllNotificationsRead } from "@/services/notifications.service"
import type { Notification } from "@/types/Notification"

function formatRelativeDate(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const minutes = Math.floor(diff / 60000)
  if (minutes < 60) return `${Math.max(1, minutes)} min atrás`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h atrás`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days} dia${days > 1 ? "s" : ""} atrás`
  return new Date(dateStr).toLocaleDateString("pt-PT")
}

export function Header() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [notifications, setNotifications] = useState<Notification[]>([])

  useEffect(() => {
    if (!user?.uid) { setNotifications([]); return }
    const notifRef = ref(rtdb, `notifications/${user.uid}`)
    return onValue(notifRef, (snapshot) => {
      if (!snapshot.exists()) { setNotifications([]); return }
      const data = snapshot.val() as Record<string, Notification>
      const sorted = Object.entries(data)
        .map(([key, val]) => ({ ...val, id: key }))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      setNotifications(sorted)
    })
  }, [user?.uid])

  const unreadCount = notifications.filter(n => !n.read).length

  const handleLogout = async () => {
    await logoutUser()
    navigate("/")
  }

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <PawHeartLogo className="w-9 h-9 text-rose-500" />
          <span className="text-lg font-bold text-rose-600 tracking-tight">PetCare</span>
        </Link>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Button
                variant="ghost"
                className="text-gray-600 hover:text-rose-600 hidden sm:flex"
                asChild
              >
                <Link to="/submeter-animal">
                  <PawPrint className="w-4 h-4 mr-2" />
                  Colocar para Adoção
                </Link>
              </Button>

              <Button
                variant="ghost"
                className="text-gray-600 hover:text-rose-600 hidden sm:flex"
                asChild
              >
                <Link to="/candidaturas">
                  <FileText className="w-4 h-4 mr-2" />
                  Candidaturas
                </Link>
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative text-gray-600 hover:text-rose-600">
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center leading-none">
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </span>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80">
                  <div className="flex items-center justify-between px-3 pt-2 pb-1">
                    <DropdownMenuLabel className="p-0 text-sm font-semibold">
                      Notificações
                    </DropdownMenuLabel>
                    {unreadCount > 0 && (
                      <button
                        onClick={e => { e.stopPropagation(); markAllNotificationsRead(user.uid) }}
                        className="text-xs text-rose-600 hover:underline cursor-pointer"
                      >
                        Marcar todas como lidas
                      </button>
                    )}
                  </div>
                  <DropdownMenuSeparator />
                  {notifications.length === 0 ? (
                    <div className="py-8 text-center">
                      <Bell className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                      <p className="text-sm text-gray-500">Sem notificações</p>
                    </div>
                  ) : (
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.slice(0, 8).map(n => (
                        <DropdownMenuItem
                          key={n.id}
                          className={`flex items-start gap-3 px-3 py-3 cursor-pointer rounded-none ${
                            !n.read ? "bg-rose-50 focus:bg-rose-100" : "focus:bg-gray-50"
                          }`}
                          onClick={() => {
                            if (!n.read) markNotificationRead(user.uid, n.id!)
                            navigate("/candidaturas")
                          }}
                        >
                          <img
                            src={n.animalImage}
                            alt={n.animalName}
                            className="w-10 h-10 rounded-md object-cover shrink-0 bg-gray-100"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-gray-800 leading-snug whitespace-normal">{n.message}</p>
                            <p className="text-[11px] text-gray-400 mt-1">{formatRelativeDate(n.date)}</p>
                          </div>
                          {!n.read && (
                            <div className="w-2 h-2 rounded-full bg-rose-500 shrink-0 mt-1.5" />
                          )}
                        </DropdownMenuItem>
                      ))}
                    </div>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="border-rose-300 text-rose-600 hover:bg-rose-50">
                    <User className="w-4 h-4 mr-2" />
                    <span className="hidden sm:inline max-w-32 truncate">{user.name}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <DropdownMenuLabel>
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link to="/candidaturas">
                      <FileText className="w-4 h-4 mr-2" />
                      Minhas Candidaturas
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="cursor-pointer text-red-600 focus:text-red-600"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sair
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                className="border-rose-300 text-rose-600 hover:bg-rose-50"
                asChild
              >
                <Link to="/login">Entrar</Link>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-gray-400 hover:text-gray-600"
                title="Acesso Administrativo"
                asChild
              >
                <Link to="/admin"><Shield className="w-4 h-4" /></Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}