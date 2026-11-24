import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Search, Map, X } from "lucide-react"

type Props = {
  searchTerm: string
  onSearchChange: (v: string) => void
  speciesFilter: string
  onSpeciesChange: (v: string) => void
  sizeFilter: string
  onSizeChange: (v: string) => void
  locationFilter: string[]
  onOpenMap: () => void
  onRemoveLocation: (district: string) => void
  onClearLocations: () => void
  onClearAll: () => void
}

export function SearchAndFilters({
  searchTerm,
  onSearchChange,
  speciesFilter,
  onSpeciesChange,
  sizeFilter,
  onSizeChange,
  locationFilter,
  onOpenMap,
  onRemoveLocation,
  onClearLocations,
  onClearAll,
}: Props) {
  const hasActiveFilters =
    searchTerm !== "" ||
    speciesFilter !== "all" ||
    sizeFilter !== "all" ||
    locationFilter.length > 0

  return (
    <div className="bg-linear-to-b from-rose-50 to-white py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-2xl font-bold text-rose-700 mb-6">
          Encontre seu novo amigo
        </h1>

        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="Pesquisar por nome..."
              className="pl-10 bg-white border-gray-300 focus:border-rose-400"
              value={searchTerm}
              onChange={e => onSearchChange(e.target.value)}
            />
          </div>

          {/* Species */}
          <Select value={speciesFilter} onValueChange={onSpeciesChange}>
            <SelectTrigger className="w-full md:w-45 bg-white border-gray-300">
              <SelectValue placeholder="Espécie" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as espécies</SelectItem>
              <SelectItem value="Cão">Cão</SelectItem>
              <SelectItem value="Gato">Gato</SelectItem>
              <SelectItem value="Coelho">Coelho</SelectItem>
              <SelectItem value="Ave">Ave</SelectItem>
            </SelectContent>
          </Select>

          {/* Size */}
          <Select value={sizeFilter} onValueChange={onSizeChange}>
            <SelectTrigger className="w-full md:w-45 bg-white border-gray-300">
              <SelectValue placeholder="Porte" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os portes</SelectItem>
              <SelectItem value="Pequeno">Pequeno</SelectItem>
              <SelectItem value="Médio">Médio</SelectItem>
              <SelectItem value="Grande">Grande</SelectItem>
            </SelectContent>
          </Select>

          {/* Map button */}
          <Button
            variant="outline"
            onClick={onOpenMap}
            className={`border-gray-300 gap-2 shrink-0 ${
              locationFilter.length > 0
                ? "border-rose-400 text-rose-600 bg-rose-50"
                : "text-gray-600 hover:text-rose-600 hover:border-rose-300"
            }`}
          >
            <Map className="w-4 h-4" />
            {locationFilter.length > 0
              ? `${locationFilter.length} zona${locationFilter.length > 1 ? "s" : ""}`
              : "Pesquisar no mapa"}
          </Button>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              onClick={onClearAll}
              className="shrink-0 text-gray-500 hover:text-rose-600 gap-1.5"
            >
              <X className="w-4 h-4" />
              Limpar filtros
            </Button>
          )}
        </div>

        {/* Active location tags */}
        {locationFilter.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mt-4">
            <span className="text-xs text-gray-500">Zonas:</span>
            {locationFilter.map(d => (
              <span
                key={d}
                className="flex items-center gap-1 px-3 py-1 bg-rose-100 text-rose-700 text-xs rounded-full font-medium"
              >
                {d}
                <button
                  onClick={() => onRemoveLocation(d)}
                  className="ml-0.5 hover:text-rose-900"
                  aria-label={`Remover ${d}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
            <button
              onClick={onClearLocations}
              className="text-xs text-gray-400 hover:text-gray-600 underline"
            >
              Limpar zonas
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
