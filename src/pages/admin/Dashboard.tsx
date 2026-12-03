import { useMemo } from "react"
import { useLoaderData } from "react-router-dom"
import { PawPrint, ClipboardList, CheckCircle, Clock } from "lucide-react"
import { Card } from "@/components/ui/card"
import type { Animal } from "@/types/Animal"
import type { Application } from "@/services/applications.service"

type DashboardLoaderData = {
  animals: Animal[]
  applications: Application[]
}

export async function dashboardLoader(): Promise<DashboardLoaderData> {
  const { fetchAnimals } = await import("@/services/animals.rtdb")
  const { fetchAllApplications } = await import("@/services/applications.service")
  const [animals, applications] = await Promise.all([fetchAnimals(), fetchAllApplications()])
  return { animals, applications }
}

const statCards = (animals: Animal[], applications: Application[]) => [
  {
    label: "Total de Animais",
    value: animals.length,
    icon: PawPrint,
    color: "text-rose-400",
    bg: "bg-rose-500/10",
  },
  {
    label: "Candidaturas Pendentes",
    value: applications.filter(a => ["Pendente", "Em análise"].includes(a.status)).length,
    icon: Clock,
    color: "text-amber-400",
    bg: "bg-amber-500/10",
  },
  {
    label: "Candidaturas Aprovadas",
    value: applications.filter(a => a.status === "Aprovado").length,
    icon: CheckCircle,
    color: "text-green-400",
    bg: "bg-green-500/10",
  },
  {
    label: "Total de Candidaturas",
    value: applications.length,
    icon: ClipboardList,
    color: "text-blue-400",
    bg: "bg-blue-500/10",
  },
]

export default function Dashboard() {
  const { animals, applications } = useLoaderData() as DashboardLoaderData
  const stats = useMemo(() => statCards(animals, applications), [animals, applications])

  const recent = applications.slice(0, 5)

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-400 text-sm mt-1">Visão geral da plataforma</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label} className="bg-gray-900 border-gray-800 p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-gray-400 text-sm">{label}</p>
              <div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
            </div>
            <p className="text-3xl font-bold text-white">{value}</p>
          </Card>
        ))}
      </div>

      <Card className="bg-gray-900 border-gray-800 p-6">
        <h2 className="text-white font-semibold mb-4">Candidaturas Recentes</h2>
        {recent.length === 0 ? (
          <p className="text-gray-500 text-sm">Nenhuma candidatura ainda.</p>
        ) : (
          <div className="space-y-3">
            {recent.map(app => (
              <div key={app.id} className="flex items-center justify-between py-2 border-b border-gray-800 last:border-0">
                <div>
                  <p className="text-white text-sm font-medium">{app.fullName}</p>
                  <p className="text-gray-500 text-xs">{app.animalName} · {new Date(app.date).toLocaleDateString("pt-PT")}</p>
                </div>
                <StatusBadge status={app.status} />
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Pendente: "bg-amber-500/15 text-amber-400",
    Aprovado: "bg-green-500/15 text-green-400",
    Rejeitado: "bg-red-500/15 text-red-400",
  }
  return (
    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${styles[status] ?? "bg-gray-700 text-gray-300"}`}>
      {status}
    </span>
  )
}