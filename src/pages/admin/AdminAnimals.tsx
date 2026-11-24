import { useState, useEffect, useCallback } from "react"
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react"
import { useForm } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import type { Animal } from "@/types/Animal"
import {
  fetchAnimals,
  createAnimal,
  updateAnimal,
  deleteAnimal,
} from "@/services/animals.rtdb"

type AnimalForm = Omit<Animal, "id">

export default function AdminAnimals() {
  const [animals, setAnimals] = useState<Animal[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Animal | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<AnimalForm>({
    defaultValues: { status: "Disponível", size: "Médio" },
  })

  const load = useCallback(async () => {
    setLoading(true)
    setAnimals(await fetchAnimals())
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  function openCreate() {
    setEditing(null)
    reset({ status: "Disponível", size: "Médio", species: "", name: "", age: 1, description: "", imageUrl: "", location: "" })
    setIsOpen(true)
  }

  function openEdit(animal: Animal) {
    setEditing(animal)
    reset({ ...animal })
    setIsOpen(true)
  }

  async function onSubmit(data: AnimalForm) {
    setIsSubmitting(true)
    setError(null)
    try {
      if (editing) {
        await updateAnimal(editing.id, data)
      } else {
        await createAnimal(data)
      }
      setIsOpen(false)
      await load()
    } catch {
      setError("Ocorreu um erro. Tenta novamente.")
    }
    setIsSubmitting(false)
  }

  async function handleDelete(id: string) {
    if (!confirm("Tens a certeza que queres eliminar este animal?")) return
    setDeletingId(id)
    await deleteAnimal(id)
    await load()
    setDeletingId(null)
  }

  const speciesValue = watch("species")
  const sizeValue = watch("size")
  const statusValue = watch("status")

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Animais</h1>
          <p className="text-gray-400 text-sm mt-1">{animals.length} animal{animals.length !== 1 ? "is" : ""} registado{animals.length !== 1 ? "s" : ""}</p>
        </div>
        <Button onClick={openCreate} className="bg-rose-600 hover:bg-rose-700 text-white gap-2">
          <Plus className="w-4 h-4" />
          Adicionar Animal
        </Button>
      </div>

      <Card className="bg-gray-900 border-gray-800 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-6 h-6 text-gray-500 animate-spin" />
          </div>
        ) : animals.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500">Nenhum animal registado.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800 text-gray-400 text-xs uppercase tracking-wide">
                <th className="text-left px-6 py-3">Animal</th>
                <th className="text-left px-6 py-3">Espécie</th>
                <th className="text-left px-6 py-3">Porte</th>
                <th className="text-left px-6 py-3">Localização</th>
                <th className="text-left px-6 py-3">Estado</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody>
              {animals.map(animal => (
                <tr key={animal.id} className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={animal.imageUrl} alt={animal.name} className="w-10 h-10 rounded-lg object-cover bg-gray-700" />
                      <div>
                        <p className="text-white font-medium">{animal.name}</p>
                        <p className="text-gray-500 text-xs">{animal.age} {animal.age === 1 ? "ano" : "anos"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-300">{animal.species ?? "—"}</td>
                  <td className="px-6 py-4 text-gray-300">{animal.size}</td>
                  <td className="px-6 py-4 text-gray-300">{animal.location ?? "—"}</td>
                  <td className="px-6 py-4">
                    <StatusBadge status={animal.status ?? "Disponível"} />
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        onClick={() => openEdit(animal)}
                        className="p-1.5 rounded text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(animal.id)}
                        disabled={deletingId === animal.id}
                        className="p-1.5 rounded text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-50"
                      >
                        {deletingId === animal.id
                          ? <Loader2 className="w-4 h-4 animate-spin" />
                          : <Trash2 className="w-4 h-4" />
                        }
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="bg-gray-900 border-gray-700 text-white max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Editar Animal" : "Adicionar Animal"}</DialogTitle>
          </DialogHeader>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-gray-300">Nome</Label>
                <Input {...register("name", { required: "Obrigatório" })} className="bg-gray-800 border-gray-700 text-white" />
                {errors.name && <p className="text-xs text-red-400">{errors.name.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label className="text-gray-300">Idade (anos)</Label>
                <Input type="number" min={0} {...register("age", { required: "Obrigatório", valueAsNumber: true })} className="bg-gray-800 border-gray-700 text-white" />
                {errors.age && <p className="text-xs text-red-400">{errors.age.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-gray-300">Espécie</Label>
                <Select value={speciesValue} onValueChange={v => setValue("species", v)}>
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                    <SelectValue placeholder="Selecionar" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    {["Cão", "Gato", "Coelho", "Ave"].map(s => (
                      <SelectItem key={s} value={s} className="text-white">{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-gray-300">Porte</Label>
                <Select value={sizeValue} onValueChange={v => setValue("size", v as Animal["size"])}>
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    {["Pequeno", "Médio", "Grande"].map(s => (
                      <SelectItem key={s} value={s} className="text-white">{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-gray-300">Localização</Label>
              <Input {...register("location")} className="bg-gray-800 border-gray-700 text-white" />
            </div>

            <div className="space-y-1.5">
              <Label className="text-gray-300">URL da Imagem</Label>
              <Input {...register("imageUrl", { required: "Obrigatório" })} className="bg-gray-800 border-gray-700 text-white" />
              {errors.imageUrl && <p className="text-xs text-red-400">{errors.imageUrl.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label className="text-gray-300">Descrição</Label>
              <textarea
                {...register("description", { required: "Obrigatório" })}
                rows={3}
                className="w-full rounded-md border border-gray-700 bg-gray-800 text-white px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
              {errors.description && <p className="text-xs text-red-400">{errors.description.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label className="text-gray-300">Estado</Label>
              <Select value={statusValue} onValueChange={v => setValue("status", v as Animal["status"])}>
                <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  {["Disponível", "Reservado", "Adotado"].map(s => (
                    <SelectItem key={s} value={s} className="text-white">{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)} className="border-gray-700 text-gray-300 hover:bg-gray-800">
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting} className="bg-rose-600 hover:bg-rose-700 text-white">
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : editing ? "Guardar" : "Adicionar"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Disponível: "bg-green-500/15 text-green-400",
    Reservado: "bg-amber-500/15 text-amber-400",
    Adotado: "bg-gray-500/15 text-gray-400",
  }
  return (
    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${styles[status] ?? "bg-gray-700 text-gray-300"}`}>
      {status}
    </span>
  )
}