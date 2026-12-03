import { useState, useEffect, useCallback } from "react"
import { Loader2, CheckCircle, XCircle } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  fetchAllApplications,
  updateApplicationStatus,
  type Application,
} from "@/services/applications.service"
import { updateAnimal } from "@/services/animals.rtdb"
import { createNotification } from "@/services/notifications.service"

type Tab = "pendentes" | "realizadas"

const statusStyles: Record<string, string> = {
  Pendente: "bg-amber-500/15 text-amber-400",
  "Em análise": "bg-amber-500/15 text-amber-400",
  Aprovado: "bg-green-500/15 text-green-400",
  Rejeitado: "bg-red-500/15 text-red-400",
}

export default function AdminApplications() {
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<Tab>("pendentes")
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setApplications(await fetchAllApplications())
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  async function handleStatusChange(app: Application, status: string) {
    const id = app.id!
    setUpdatingId(id)

    await updateApplicationStatus(id, status)

    const message = status === "Aprovado"
      ? `A tua candidatura para adotar ${app.animalName} foi aprovada! Entraremos em contacto em breve.`
      : `A tua candidatura para adotar ${app.animalName} não foi selecionada desta vez.`

    await createNotification({
      userId: app.userId,
      type: status === "Aprovado" ? "candidatura_aprovada" : "candidatura_rejeitada",
      message,
      animalName: app.animalName,
      animalImage: app.animalImage,
      applicationId: id,
      date: new Date().toISOString(),
      read: false,
    })

    if (status === "Aprovado") {
      await updateAnimal(app.animalId, { status: "Adotado" })
    }

    setApplications(prev =>
      prev.map(a => (a.id === id ? { ...a, status } : a))
    )
    setUpdatingId(null)
  }

  const pending = applications.filter(a => ["Pendente", "Em análise"].includes(a.status))
  const approved = applications.filter(a => a.status === "Aprovado")
  const rejected = applications.filter(a => a.status === "Rejeitado")

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Candidaturas</h1>
        <p className="text-gray-400 text-sm mt-1">{applications.length} candidatura{applications.length !== 1 ? "s" : ""} no total</p>
      </div>

      <div className="flex gap-1 mb-6 bg-gray-900 border border-gray-800 rounded-lg p-1 w-fit">
        <button
          onClick={() => setTab("pendentes")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            tab === "pendentes"
              ? "bg-gray-700 text-white"
              : "text-gray-400 hover:text-white"
          }`}
        >
          Pendentes
          {pending.length > 0 && (
            <span className="ml-2 bg-amber-500/20 text-amber-400 text-xs px-1.5 py-0.5 rounded-full">
              {pending.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab("realizadas")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            tab === "realizadas"
              ? "bg-gray-700 text-white"
              : "text-gray-400 hover:text-white"
          }`}
        >
          Realizadas
          {(approved.length + rejected.length) > 0 && (
            <span className="ml-2 bg-gray-700 text-gray-300 text-xs px-1.5 py-0.5 rounded-full">
              {approved.length + rejected.length}
            </span>
          )}
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 text-gray-500 animate-spin" />
        </div>
      ) : tab === "pendentes" ? (
        <Card className="bg-gray-900 border-gray-800 overflow-hidden">
          {pending.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-gray-500">Nenhuma candidatura pendente.</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800 text-gray-400 text-xs uppercase tracking-wide">
                  <th className="text-left px-6 py-3">Candidato</th>
                  <th className="text-left px-6 py-3">Animal</th>
                  <th className="text-left px-6 py-3">Data</th>
                  <th className="text-left px-6 py-3">Contacto</th>
                  <th className="text-left px-6 py-3">Estado</th>
                </tr>
              </thead>
              <tbody>
                {pending.map(app => (
                  <tr key={app.id} className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-white font-medium">{app.fullName}</p>
                      <p className="text-gray-500 text-xs">{app.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <img src={app.animalImage} alt={app.animalName} className="w-8 h-8 rounded object-cover bg-gray-700" />
                        <span className="text-gray-300">{app.animalName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-400">
                      {new Date(app.date).toLocaleDateString("pt-PT")}
                    </td>
                    <td className="px-6 py-4 text-gray-400">{app.phone}</td>
                    <td className="px-6 py-4">
                      {updatingId === app.id ? (
                        <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                      ) : (
                        <Select value={app.status} onValueChange={v => handleStatusChange(app, v)}>
                          <SelectTrigger className={`w-32 border-0 text-xs font-medium rounded-full px-2.5 py-1 h-auto ${statusStyles[app.status] ?? "bg-gray-700 text-gray-300"}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-gray-800 border-gray-700">
                            {["Pendente", "Em análise", "Aprovado", "Rejeitado"].map(s => (
                              <SelectItem key={s} value={s} className="text-white text-xs">{s}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle className="w-4 h-4 text-green-400" />
              <h2 className="text-sm font-semibold text-green-400 uppercase tracking-wide">
                Aprovadas
              </h2>
              <span className="text-xs text-gray-500">({approved.length})</span>
            </div>
            <Card className="bg-gray-900 border-gray-800 overflow-hidden">
              {approved.length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-gray-500 text-sm">Nenhuma candidatura aprovada.</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-800">
                  {approved.map(app => (
                    <div key={app.id} className="flex items-center gap-3 px-4 py-3">
                      <img
                        src={app.animalImage}
                        alt={app.animalName}
                        className="w-10 h-10 rounded-md object-cover shrink-0 bg-gray-700"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium truncate">{app.fullName}</p>
                        <p className="text-gray-400 text-xs truncate">
                          {app.animalName} · {new Date(app.date).toLocaleDateString("pt-PT")}
                        </p>
                        <p className="text-gray-500 text-xs truncate">{app.email}</p>
                      </div>
                      <span className="shrink-0 text-[11px] font-medium bg-green-500/15 text-green-400 px-2 py-0.5 rounded-full">
                        Aprovado
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-3">
              <XCircle className="w-4 h-4 text-red-400" />
              <h2 className="text-sm font-semibold text-red-400 uppercase tracking-wide">
                Rejeitadas
              </h2>
              <span className="text-xs text-gray-500">({rejected.length})</span>
            </div>
            <Card className="bg-gray-900 border-gray-800 overflow-hidden">
              {rejected.length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-gray-500 text-sm">Nenhuma candidatura rejeitada.</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-800">
                  {rejected.map(app => (
                    <div key={app.id} className="flex items-center gap-3 px-4 py-3">
                      <img
                        src={app.animalImage}
                        alt={app.animalName}
                        className="w-10 h-10 rounded-md object-cover shrink-0 bg-gray-700"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium truncate">{app.fullName}</p>
                        <p className="text-gray-400 text-xs truncate">
                          {app.animalName} · {new Date(app.date).toLocaleDateString("pt-PT")}
                        </p>
                        <p className="text-gray-500 text-xs truncate">{app.email}</p>
                      </div>
                      <span className="shrink-0 text-[11px] font-medium bg-red-500/15 text-red-400 px-2 py-0.5 rounded-full">
                        Rejeitado
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}