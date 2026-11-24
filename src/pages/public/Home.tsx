import { useState, useMemo } from "react"
import { useLoaderData } from "react-router-dom"
import type { Animal } from "@/types/Animal"
import { AnimalCard } from "@/components/common/AnimalCard"
import { SearchAndFilters } from "@/components/home/SearchAndFilters"
import { MapSearch } from "@/components/home/MapSearch"

type HomeLoaderData = {
  animals: Animal[]
}

export default function Home() {
  const { animals } = useLoaderData() as HomeLoaderData

  const [searchTerm, setSearchTerm] = useState("")
  const [speciesFilter, setSpeciesFilter] = useState("all")
  const [sizeFilter, setSizeFilter] = useState("all")
  const [locationFilter, setLocationFilter] = useState<string[]>([])
  const [showMap, setShowMap] = useState(false)

  const filteredAnimals = useMemo(() => {
    return animals.filter(a => {
      if (a.status === "Adotado") return false
      const matchesSearch = a.name.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesSize = sizeFilter === "all" || a.size === sizeFilter
      const animalSpecies = a.species ?? "all"
      const matchesSpecies = speciesFilter === "all" || animalSpecies === speciesFilter
      const matchesLocation =
        locationFilter.length === 0 ||
        locationFilter.some(district =>
          a.location?.toLowerCase().includes(district.toLowerCase())
        )
      return matchesSearch && matchesSpecies && matchesSize && matchesLocation
    })
  }, [animals, searchTerm, speciesFilter, sizeFilter, locationFilter])

  return (
    <>
      <SearchAndFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        speciesFilter={speciesFilter}
        onSpeciesChange={setSpeciesFilter}
        sizeFilter={sizeFilter}
        onSizeChange={setSizeFilter}
        locationFilter={locationFilter}
        onOpenMap={() => setShowMap(true)}
        onRemoveLocation={d => setLocationFilter(prev => prev.filter(x => x !== d))}
        onClearLocations={() => setLocationFilter([])}
        onClearAll={() => {
          setSearchTerm("")
          setSpeciesFilter("all")
          setSizeFilter("all")
          setLocationFilter([])
        }}
      />

      <section className="flex-1">
        <div className="container mx-auto px-4 py-8">
          {filteredAnimals.length > 0 ? (
            <>
              {locationFilter.length > 0 && (
                <p className="text-sm text-gray-500 mb-4">
                  {filteredAnimals.length}{" "}
                  {filteredAnimals.length === 1 ? "animal encontrado" : "animais encontrados"} em{" "}
                  {locationFilter.join(", ")}
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredAnimals.map(animal => (
                  <AnimalCard key={animal.id} animal={animal} />
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-16">
              <p className="text-gray-500">
                Nenhum animal encontrado com os filtros selecionados.
              </p>
            </div>
          )}
        </div>
      </section>

      {showMap && (
        <MapSearch
          selectedDistricts={locationFilter}
          onConfirm={districts => {
            setLocationFilter(districts)
            setShowMap(false)
          }}
          onClose={() => setShowMap(false)}
        />
      )}
    </>
  )
}
