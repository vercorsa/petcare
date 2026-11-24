import { Link, useLoaderData, useNavigate } from "react-router-dom"
import { ArrowLeft, Heart, Calendar, Ruler, MapPin } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { useAuth } from "@/contexts/AuthContext"
import type { Animal } from "@/types/Animal"

type AnimalDetailsLoaderData = { animal: Animal }

const statusStyles = {
  Disponível: "bg-green-100 text-green-700 border-green-200",
  Reservado: "bg-amber-100 text-amber-700 border-amber-200",
  Adotado: "bg-gray-100 text-gray-700 border-gray-200",
} as const

export default function AnimalDetails() {
  const { animal } = useLoaderData() as AnimalDetailsLoaderData
  const { user } = useAuth()
  const navigate = useNavigate()

  const status = animal.status ?? "Disponível"
  const ageLabel = `${animal.age} ${animal.age === 1 ? "ano" : "anos"}`

  const handleAdopt = () => {
    if (user) {
      navigate(`/adotar/${animal.id}`)
    } else {
      navigate(`/login?from=/adotar/${animal.id}`)
    }
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl">
      <Button variant="ghost" asChild className="mb-6 text-gray-600 hover:text-gray-900">
        <Link to="/"><ArrowLeft className="w-4 h-4 mr-2" />Voltar</Link>
      </Button>

      <div className="mb-8 overflow-hidden rounded-lg aspect-video md:aspect-21/9 bg-gray-100">
        <img
          src={animal.imageUrl}
          alt={animal.name}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="mb-6">
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <h1 className="text-3xl font-bold text-gray-900">{animal.name}</h1>
              <Badge variant="outline" className={statusStyles[status]}>
                {status}
              </Badge>
            </div>

            <div className="flex flex-wrap gap-4 text-gray-600">
              {animal.species && (
                <div className="flex items-center gap-2">
                  <Heart className="w-5 h-5 text-rose-500" />
                  <span>{animal.species}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-rose-500" />
                <span>{ageLabel}</span>
              </div>
              <div className="flex items-center gap-2">
                <Ruler className="w-5 h-5 text-rose-500" />
                <span>Porte {animal.size}</span>
              </div>
              {animal.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-rose-500" />
                  <span>{animal.location}</span>
                </div>
              )}
            </div>
          </div>

          <Card className="p-6 mb-6 border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Sobre o {animal.name}</h2>
            <p className="text-gray-700 leading-relaxed">{animal.description}</p>
          </Card>

          <div className="lg:hidden mb-6">
            <Card className="p-6 bg-rose-50 border-rose-100 text-center">
              <p className="text-gray-700">💕 Este animal está à espera de um lar</p>
            </Card>
          </div>
        </div>

        <div className="lg:col-span-1">
          <Card className="p-6 border-gray-200 lg:sticky lg:top-6">
            <div className="hidden lg:block mb-6 p-4 bg-rose-50 rounded-lg border border-rose-100">
              <p className="text-gray-700 text-center">
                💕 Este animal está à espera de um lar
              </p>
            </div>

            <Button
              className="w-full bg-rose-600 hover:bg-rose-700 text-white py-6 mb-4"
              disabled={status === "Adotado"}
              onClick={handleAdopt}
            >
              {status === "Adotado" ? "Já foi adotado" : "Candidatar à Adoção"}
            </Button>

            <div className="space-y-3 pt-4 border-t border-gray-200">
              {animal.species && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">Espécie</p>
                  <p className="text-gray-900">{animal.species}</p>
                </div>
              )}
              <div>
                <p className="text-sm text-gray-500 mb-1">Porte</p>
                <p className="text-gray-900">{animal.size}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Idade</p>
                <p className="text-gray-900">{ageLabel}</p>
              </div>
              {animal.location && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">Localização</p>
                  <p className="text-gray-900">{animal.location}</p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
