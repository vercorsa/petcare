import { NavLink, Outlet, useNavigate } from "react-router-dom"
import { LayoutDashboard, PawPrint, ClipboardList, Inbox, LogOut, Shield } from "lucide-react"
import { signOut } from "firebase/auth"
import { auth } from "@/lib/firebase"

const navItems = [
  { to: "/admin/dashboard",    icon: LayoutDashboard, label: "Dashboard" },
  { to: "/admin/animals",      icon: PawPrint,        label: "Animais" },
  { to: "/admin/applications", icon: ClipboardList,   label: "Candidaturas" },
  { to: "/admin/submissions",  icon: Inbox,           label: "Submissões" },
]

export function AdminLayout() {
  const navigate = useNavigate()

  async function handleLogout() {
    localStorage.removeItem("petcareAdminSession")
    await signOut(auth)
    navigate("/admin")
  }

  return (
    <div className="flex min-h-screen bg-gray-950">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col">
        <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-800">
          <div className="w-8 h-8 bg-rose-600 rounded-lg flex items-center justify-center shrink-0">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-white font-semibold text-sm">PetCare</p>
            <p className="text-gray-500 text-xs">Administração</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-rose-600/20 text-rose-400"
                    : "text-gray-400 hover:bg-gray-800 hover:text-gray-200"
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-gray-800">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm font-medium text-gray-400 hover:bg-gray-800 hover:text-gray-200 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}