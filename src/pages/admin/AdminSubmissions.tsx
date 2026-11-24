import { useState, useEffect, useCallback } from "react"
import { Loader2, Check, X, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { fetchAllSubmissions, updateSubmissionStatus } from "@/services/submissions.service"
import { createAnimal } from "@/services/animals.rtdb"
import type { AnimalSubmission } from "@/types/AnimalSubmission"

type StatusFilter = "Todos" | AnimalSubmission["status"]

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Pendente:  "bg-amber-500/15 text-amber-400",
    Aprovado:  "bg-green-500/15 text-green-400",
    Rejeitado: "bg-red-500/15 text-red-400",
  }
  return (
    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${styles[status] ?? "bg-gray-700 text-gray-300"}`}>
      {status}
    </span>
  )
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("pt-PT", { day: "numeric", month: "short", year: "numeric" })
}

export default function AdminSubmissions() {
  const [submissions, setSubmissions] = useState<AnimalSubmission[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<StatusFilter>("Todos")
  const [selected, setSelected] = useState<AnimalSubmission | null>(null)
  const [processing, setProcessing] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setSubmissions(await fetchAllSubmissions())
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = filter === "Todos"
    ? submissions
    : submissions.filter(s => s.status === filter)

  const pendingCount = submissions.filter(s => s.status === "Pendente").length

  async function handleApprove(sub: AnimalSubmission) {
    if (!sub.id) return
    setProcessing(sub.id)
    try {
      await createAnimal({
        name: sub.name,
        species: sub.species,
        age: sub.age,
        size: sub.size,
        location: sub.location,
        description: sub.description,
        imageUrl: sub.imageUrl,
        status: "Disponível",
      })
      await updateSubmissionStatus(sub.id, "Aprovado")
      setSubmissions(prev =>
        prev.map(s => s.id === sub.id ? { ...s, status: "Aprovado" } : s)
      )
      setSelected(prev => prev?.id === sub.id ? { ...prev, status: "Aprovado" } as AnimalSubmission : prev)
    } finally {
      setProcessing(null)
    }
  }

  async function handleReject(sub: AnimalSubmission) {
    if (!sub.id) return
    setProcessing(sub.id)
    try {
      await updateSubmissionStatus(sub.id, "Rejeitado")
      setSubmissions(prev =>
        prev.map(s => s.id === sub.id ? { ...s, status: "Rejeitado" } : s)
      )
      setSelected(prev => prev?.id === sub.id ? { ...prev, status: "Rejeitado" } as AnimalSubmission : prev)
    } finally {
      setProcessing(null)
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Submissões</h1>
          <p className="text-gray-400 text-sm mt-1">
            {pendingCount} pendente{pendingCount !== 1 ? "s" : ""} · {submissions.length} total
          </p>
        </div>
        <Select value={filter} onValueChange={v => setFilter(v as StatusFilter)}>
          <SelectTrigger className="w-36 bg-gray-800 border-gray-700 text-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-gray-800 border-gray-700">
            {(["Todos", "Pendente", "Aprovado", "Rejeitado"] as StatusFilter[]).map(s => (
              <SelectItem key={s} value={s} className="text-white">{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card className="bg-gray-900 border-gray-800 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-6 h-6 text-gray-500 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500">Nenhuma submissão{filter !== "Todos" ? ` com estado "${filter}"` : ""}.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800 text-gray-400 text-xs uppercase tracking-wide">
                <th className="text-left px-6 py-3">Animal</th>
                <th className="text-left px-6 py-3">Espécie</th>
                <th className="text-left px-6 py-3">Localização</th>
                <th className="text-left px-6 py-3">Contacto</th>
                <th className="text-left px-6 py-3">Data</th>
                <th className="text-left px-6 py-3">Estado</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map(sub => (
                <tr key={sub.id} className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={sub.imageUrl}
                        alt={sub.name}
                        className="w-10 h-10 rounded-lg object-cover bg-gray-700"
                        onError={e => { (e.target as HTMLImageElement).src = "https://placehold.co/40x40/374151/9ca3af?text=?" }}
                      />
                      <div>
                        <p className="text-white font-medium">{sub.name}</p>
                        <p className="text-gray-500 text-xs">{sub.age} {sub.age === 1 ? "ano" : "anos"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-300">{sub.species}</td>
                  <td className="px-6 py-4 text-gray-300">{sub.location}</td>
                  <td className="px-6 py-4">
                    <p className="text-gray-300 text-xs">{sub.contactName}</p>
                    <p className="text-gray-500 text-xs">{sub.contactPhone}</p>
                  </td>
                  <td className="px-6 py-4 text-gray-400 text-xs">{formatDate(sub.submittedAt)}</td>
                  <td className="px-6 py-4"><StatusBadge status={sub.status} /></td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        onClick={() => setSelected(sub)}
                        className="p-1.5 rounded text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
                        title="Ver detalhes"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {sub.status === "Pendente" && (
                        <>
                          <button
                            onClick={() => handleApprove(sub)}
                            disabled={processing === sub.id}
                            className="p-1.5 rounded text-gray-400 hover:text-green-400 hover:bg-green-500/10 transition-colors disabled:opacity-50"
                            title="Aprovar"
                          >
                            {processing === sub.id
                              ? <Loader2 className="w-4 h-4 animate-spin" />
                              : <Check className="w-4 h-4" />
                            }
                          </button>
                          <button
                            onClick={() => handleReject(sub)}
                            disabled={processing === sub.id}
                            className="p-1.5 rounded text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-50"
                            title="Rejeitar"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <Dialog open={!!selected} onOpenChange={open => !open && setSelected(null)}>
        {selected && (
          <DialogContent className="bg-gray-900 border-gray-700 text-white max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3">
                <img
                  src={selected.imageUrl}
                  alt={selected.name}
                  className="w-10 h-10 rounded-lg object-cover bg-gray-700"
                  onError={e => { (e.target as HTMLImageElement).src = "https://placehold.co/40x40/374151/9ca3af?text=?" }}
                />
                {selected.name}
                <StatusBadge status={selected.status} />
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-5 mt-2">
              <Section title="Animal">
                <Row label="Espécie" value={selected.species} />
                <Row label="Idade" value={`${selected.age} ${selected.age === 1 ? "ano" : "anos"}`} />
                <Row label="Porte" value={selected.size} />
                <Row label="Localização" value={selected.location} />
              </Section>

              <Section title="Descrição">
                <p className="text-gray-300 text-sm leading-relaxed">{selected.description}</p>
              </Section>

              <Section title="Contacto">
                <Row label="Nome" value={selected.contactName} />
                <Row label="E-mail" value={selected.contactEmail} />
                <Row label="Telefone" value={selected.contactPhone} />
              </Section>

              <Section title="Fotografia">
                <img
                  src={selected.imageUrl}
                  alt={selected.name}
                  className="w-full rounded-lg object-cover max-h-48 bg-gray-700"
                  onError={e => { (e.target as HTMLImageElement).src = "https://placehold.co/400x200/374151/9ca3af?text=Sem+imagem" }}
                />
                <p className="text-gray-500 text-xs mt-1 break-all">{selected.imageUrl}</p>
              </Section>

              {selected.status === "Pendente" && (
                <div className="flex gap-3 pt-2">
                  <Button
                    onClick={() => handleApprove(selected)}
                    disabled={!!processing}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                  >
                    {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Check className="w-4 h-4 mr-2" />Aprovar e publicar</>}
                  </Button>
                  <Button
                    onClick={() => handleReject(selected)}
                    disabled={!!processing}
                    variant="outline"
                    className="flex-1 border-red-800 text-red-400 hover:bg-red-500/10"
                  >
                    <X className="w-4 h-4 mr-2" />Rejeitar
                  </Button>
                </div>
              )}
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{title}</p>
      <div className="space-y-1.5">{children}</div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="text-gray-200">{value}</span>
    </div>
  )
}