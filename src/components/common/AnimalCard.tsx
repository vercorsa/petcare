import { Link } from "react-router-dom"
import { MapPin } from "lucide-react"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Animal } from "@/types/Animal"

interface AnimalCardProps {
  animal: Animal
}

export function AnimalCard({ animal }: AnimalCardProps) {
  const ageLabel = `${animal.age} ${animal.age === 1 ? "ano" : "anos"}`

  return (
    <Card className="overflow-hidden border-gray-200 hover:shadow-lg transition-shadow">
      <div className="aspect-square overflow-hidden">
        <img
          src={animal.imageUrl}
          alt={animal.name}
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
        />
      </div>

      <CardContent className="p-4">
        <h3 className="font-semibold text-gray-900 mb-2">{animal.name}</h3>

        <div className="flex flex-wrap gap-2 mb-3">
          {animal.species && (
            <Badge className="bg-rose-100 text-rose-700 hover:bg-rose-100 border-0">
              {animal.species}
            </Badge>
          )}
          <Badge variant="outline" className="border-gray-300 text-gray-700">
            {animal.size}
          </Badge>
          <Badge variant="outline" className="border-gray-300 text-gray-700">
            {ageLabel}
          </Badge>
        </div>

        {animal.location && (
          <div className="flex items-center gap-1 text-gray-600">
            <MapPin className="w-4 h-4 shrink-0" />
            <span className="text-sm">{animal.location}</span>
          </div>
        )}
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <Button
          asChild
          className="w-full bg-rose-600 hover:bg-rose-700 text-white"
        >
          <Link to={`/animal/${animal.id}`}>Ver Detalhes</Link>
        </Button>
      </CardFooter>
    </Card>
  )
}
