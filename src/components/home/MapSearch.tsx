import { useState, useEffect, useRef, useMemo } from "react"
import {
  MapContainer, TileLayer, GeoJSON as GeoJSONLayer,
  useMap, useMapEvents,
} from "react-leaflet"
import type { GeoJsonObject, Feature } from "geojson"
import type L from "leaflet"
import "leaflet/dist/leaflet.css"
import { X, Search, ChevronDown, ChevronRight, MapPin, Layers } from "lucide-react"
import { Button } from "@/components/ui/button"

// ─── Static data ────────────────────────────────────────────────────────────

const PT_LOCATIONS: Record<string, string[]> = {
  "Viana do Castelo": [
    "Arcos de Valdevez","Caminha","Melgaço","Monção","Paredes de Coura",
    "Ponte da Barca","Ponte de Lima","Valença","Viana do Castelo","Vila Nova de Cerveira",
  ],
  "Braga": [
    "Amares","Barcelos","Braga","Cabeceiras de Basto","Celorico de Basto",
    "Esposende","Fafe","Guimarães","Póvoa de Lanhoso","Terras de Bouro",
    "Vieira do Minho","Vila Nova de Famalicão","Vila Verde","Vizela",
  ],
  "Vila Real": [
    "Alijó","Boticas","Chaves","Mesão Frio","Mondim de Basto","Montalegre",
    "Murça","Peso da Régua","Ribeira de Pena","Sabrosa",
    "Santa Marta de Penaguião","Valpaços","Vila Pouca de Aguiar","Vila Real",
  ],
  "Bragança": [
    "Alfândega da Fé","Bragança","Carrazeda de Ansiães","Freixo de Espada à Cinta",
    "Macedo de Cavaleiros","Miranda do Douro","Mirandela","Mogadouro",
    "Torre de Moncorvo","Vila Flôr","Vimioso","Vinhais",
  ],
  "Porto": [
    "Amarante","Baião","Felgueiras","Gondomar","Lousada","Maia",
    "Marco de Canaveses","Matosinhos","Paços de Ferreira","Paredes",
    "Penafiel","Porto","Póvoa de Varzim","Santo Tirso","Trofa",
    "Valongo","Vila do Conde","Vila Nova de Gaia",
  ],
  "Aveiro": [
    "Águeda","Albergaria-a-Velha","Anadia","Arouca","Aveiro",
    "Castelo de Paiva","Espinho","Estarreja","Ílhavo","Mealhada",
    "Murtosa","Oliveira de Azeméis","Oliveira do Bairro","Ovar",
    "Santa Maria da Feira","São João da Madeira","Sever do Vouga","Vagos","Vale de Cambra",
  ],
  "Viseu": [
    "Armamar","Carregal do Sal","Castro Daire","Cinfães","Lamego",
    "Mangualde","Moimenta da Beira","Mortágua","Nelas","Oliveira de Frades",
    "Penalva do Castelo","Penedono","Resende","Santa Comba Dão",
    "São João da Pesqueira","São Pedro do Sul","Sátão","Sernancelhe",
    "Tabuaço","Tarouca","Tondela","Vila Nova de Paiva","Viseu","Vouzela",
  ],
  "Guarda": [
    "Aguiar da Beira","Almeida","Celorico da Beira","Figueira de Castelo Rodrigo",
    "Fornos de Algodres","Gouveia","Guarda","Manteigas","Mêda",
    "Pinhel","Sabugal","Seia","Trancoso","Vila Nova de Foz Côa",
  ],
  "Coimbra": [
    "Arganil","Cantanhede","Coimbra","Condeixa-a-Nova","Figueira da Foz",
    "Góis","Lousã","Mira","Miranda do Corvo","Montemor-o-Velho",
    "Oliveira do Hospital","Pampilhosa da Serra","Penacova","Penela",
    "Soure","Tábua","Vila Nova de Poiares",
  ],
  "Castelo Branco": [
    "Belmonte","Castelo Branco","Covilhã","Fundão","Idanha-a-Nova",
    "Oleiros","Penamacor","Proença-a-Nova","Sertã","Vila de Rei","Vila Velha de Ródão",
  ],
  "Leiria": [
    "Alcobaça","Alvaiázere","Ansião","Batalha","Bombarral",
    "Caldas da Rainha","Castanheira de Pêra","Figueiró dos Vinhos",
    "Leiria","Marinha Grande","Nazaré","Óbidos","Pedrógão Grande",
    "Peniche","Pombal","Porto de Mós",
  ],
  "Santarém": [
    "Abrantes","Alcanena","Almeirim","Alpiarça","Benavente","Cartaxo",
    "Chamusca","Constância","Coruche","Entroncamento","Ferreira do Zêzere",
    "Golegã","Mação","Ourém","Rio Maior","Salvaterra de Magos",
    "Santarém","Sardoal","Tomar","Torres Novas","Vila Nova da Barquinha",
  ],
  "Portalegre": [
    "Alter do Chão","Arronches","Avis","Campo Maior","Castelo de Vide",
    "Crato","Elvas","Fronteira","Gavião","Marvão",
    "Monforte","Nisa","Ponte de Sor","Portalegre","Sousel",
  ],
  "Lisboa": [
    "Alenquer","Amadora","Arruda dos Vinhos","Azambuja","Cadaval",
    "Cascais","Lisboa","Loures","Lourinhã","Mafra",
    "Odivelas","Oeiras","Sintra","Sobral de Monte Agraço",
    "Torres Vedras","Vila Franca de Xira",
  ],
  "Setúbal": [
    "Alcácer do Sal","Alcochete","Almada","Barreiro","Grândola",
    "Moita","Montijo","Palmela","Santiago do Cacém","Seixal",
    "Sesimbra","Setúbal","Sines",
  ],
  "Évora": [
    "Alandroal","Arraiolos","Borba","Estremoz","Évora","Montemor-o-Novo",
    "Mora","Mourão","Portel","Redondo","Reguengos de Monsaraz",
    "Vendas Novas","Viana do Alentejo","Vila Viçosa",
  ],
  "Beja": [
    "Aljustrel","Almodôvar","Alvito","Barrancos","Beja","Castro Verde",
    "Cuba","Ferreira do Alentejo","Mértola","Moura","Odemira",
    "Ourique","Serpa","Vidigueira",
  ],
  "Faro": [
    "Albufeira","Alcoutim","Aljezur","Castro Marim","Faro","Lagoa",
    "Lagos","Loulé","Monchique","Olhão","Portimão",
    "São Brás de Alportel","Silves","Tavira","Vila do Bispo","Vila Real de Santo António",
  ],
}

const ALL_MUNICIPALITIES = Object.entries(PT_LOCATIONS).flatMap(([district, munis]) =>
  munis.map(m => ({ municipality: m, district }))
)

// NUTS2 → traditional districts mapping (for clicking regions on the map)
const NUTS2_TO_DISTRICTS: Record<string, string[]> = {
  "Norte":                         ["Viana do Castelo","Braga","Vila Real","Bragança","Porto"],
  "Centro (PT)":                   ["Aveiro","Viseu","Guarda","Coimbra","Castelo Branco","Leiria"],
  "Área Metropolitana de Lisboa":  ["Lisboa","Setúbal"],
  "Alentejo":                      ["Portalegre","Évora","Beja","Santarém"],
  "Algarve":                       ["Faro"],
  "Região Autónoma dos Açores":    [],
  "Região Autónoma da Madeira":    [],
}

// Local GeoJSON files (no CORS, served from same origin)
const GEO = {
  regions:       "/data/portugal-regions.geojson",
  districts:     "/data/portugal-districts.geojson",
  municipalities: "/data/portugal-municipalities.geojson",
}

const PORTUGAL_CENTER: [number, number] = [39.6, -8.0]

type ZoomLevel = "regions" | "districts" | "municipalities"

function getZoomLevel(zoom: number): ZoomLevel {
  if (zoom >= 10) return "municipalities"
  if (zoom >= 8)  return "districts"
  return "regions"
}

function getLevelLabel(level: ZoomLevel) {
  return level === "regions" ? "Regiões" : level === "districts" ? "Distritos" : "Municípios"
}

// ─── Map interaction setup ───────────────────────────────────────────────────

function MapInteractionSetup() {
  const map = useMap()
  useEffect(() => {
    map.dragging.enable()
    map.scrollWheelZoom.enable()
    map.touchZoom.enable()
    map.doubleClickZoom.enable()
    const container = map.getContainer()
    container.style.cursor = "grab"
    const onDown = () => { container.style.cursor = "grabbing" }
    const onUp   = () => { container.style.cursor = "grab" }
    map.on("mousedown", onDown)
    map.on("mouseup",   onUp)
    return () => {
      map.off("mousedown", onDown)
      map.off("mouseup",   onUp)
    }
  }, [map])
  return null
}

// ─── Zoom-aware GeoJSON layers ───────────────────────────────────────────────

interface LayersProps {
  selected: string[]
  setSelected: React.Dispatch<React.SetStateAction<string[]>>
  onZoomLevelChange: (level: ZoomLevel) => void
}

function ZoomAwareLayers({ selected, setSelected, onZoomLevelChange }: LayersProps) {
  const map = useMap()
  const [zoom, setZoom] = useState(map.getZoom())

  // Bug 2 fix: update ref synchronously during render (not in useEffect)
  // so styleFeature always reads the latest selection when the layer remounts.
  const selectedRef = useRef(selected)
  selectedRef.current = selected

  const [data, setData] = useState<Record<ZoomLevel, GeoJsonObject | null>>({
    regions: null, districts: null, municipalities: null,
  })

  const level = getZoomLevel(zoom)

  useMapEvents({ zoomend: () => setZoom(map.getZoom()) })

  useEffect(() => { onZoomLevelChange(level) }, [level, onZoomLevelChange])

  // Lazy-load GeoJSON files only when each level is first needed
  useEffect(() => {
    if (!data.regions) {
      fetch(GEO.regions).then(r => r.json())
        .then(d => setData(prev => ({ ...prev, regions: d })))
        .catch(() => {/* silent */})
    }
  }, [data.regions])

  useEffect(() => {
    if (level === "districts" && !data.districts) {
      fetch(GEO.districts).then(r => r.json())
        .then(d => setData(prev => ({ ...prev, districts: d })))
        .catch(() => {/* silent */})
    }
  }, [level, data.districts])

  useEffect(() => {
    if (level === "municipalities" && !data.municipalities) {
      fetch(GEO.municipalities).then(r => r.json())
        .then(d => setData(prev => ({ ...prev, municipalities: d })))
        .catch(() => {/* silent */})
    }
  }, [level, data.municipalities])

  // Bug 3 fix: track what data is ACTUALLY being shown (fallback-aware).
  // If target level data is still loading, use the best available fallback.
  const activeData: GeoJsonObject | null = data[level]
    ?? (level === "municipalities" ? data.districts ?? data.regions : data.regions)
    ?? null

  const activeLevel: ZoomLevel = data[level]
    ? level
    : level === "municipalities" ? (data.districts ? "districts" : "regions")
    : "regions"

  const weight = activeLevel === "regions" ? 3 : activeLevel === "districts" ? 2.5 : 1.8

  // Helper: all municipality names that belong to a given district name
  const musForDistrict = (districtName: string) => PT_LOCATIONS[districtName] ?? []

  // Helper: all municipality names that belong to a NUTS2 region
  const musForRegion = (regionName: string) =>
    (NUTS2_TO_DISTRICTS[regionName] ?? []).flatMap(d => musForDistrict(d))

  // Bug 4 fix: styleFeature always reasons about municipalities in selected —
  // never checks for district/region names directly (avoids "Porto" ambiguity).
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const styleFeature = (feature?: Feature<any, any>) => {
    const props = feature?.properties ?? null
    let selectedCount = 0
    let totalCount    = 1

    if (activeLevel === "regions") {
      const regionName = props?.NUTS_NAME ?? props?.NAME_LATN ?? ""
      const munis = musForRegion(regionName)
      totalCount    = munis.length
      selectedCount = munis.filter(m => selectedRef.current.includes(m)).length
    } else if (activeLevel === "districts") {
      const munis = musForDistrict(props?.NAME_1 ?? "")
      totalCount    = munis.length
      selectedCount = munis.filter(m => selectedRef.current.includes(m)).length
    } else {
      // Municipality level
      selectedCount = selectedRef.current.includes(props?.NAME_2 ?? "") ? 1 : 0
    }

    const hasSome = selectedCount > 0
    const hasAll  = totalCount > 0 && selectedCount === totalCount

    return {
      fillColor:   hasSome ? "#f43f5e" : "#ffffff",
      fillOpacity: hasAll ? 0.5 : hasSome ? 0.25 : 0.06,   // partial = lighter
      color:       hasSome ? "#e11d48" : "#374151",
      weight,
    }
  }

  // Bug 1 + Bug 3 fix: all click handlers add/remove MUNICIPALITY names only.
  // District and region names are never stored in selected — eliminates all
  // name collisions (e.g. district "Porto" vs city "Porto").
  // Bug 3 fix: use activeLevel (not level) to correctly handle fallback data.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const onEachFeature = (feature: Feature<any, any>, layer: L.Layer) => {
    const props = feature.properties as Record<string, string> | null
    if (!props) return
    const path = layer as L.Path

    let tooltip     = ""
    let handleClick = () => {}

    if (activeLevel === "regions") {
      const regionName = props.NUTS_NAME ?? props.NAME_LATN ?? ""
      if (!regionName) return
      const munis = musForRegion(regionName)
      tooltip = `<strong>${regionName}</strong><br/><span style="font-size:11px;color:#6b7280">Clique para selecionar municípios</span>`
      handleClick = () => {
        if (!munis.length) return
        const allSel = munis.every(m => selectedRef.current.includes(m))
        setSelected(prev =>
          allSel ? prev.filter(m => !munis.includes(m)) : [...new Set([...prev, ...munis])]
        )
      }

    } else if (activeLevel === "districts") {
      const distName = props.NAME_1 ?? ""
      if (!distName) return
      const munis = musForDistrict(distName)
      tooltip = `<strong>${distName}</strong><br/><span style="font-size:11px;color:#6b7280">Distrito — clique para selecionar</span>`
      handleClick = () => {
        if (!munis.length) return
        const allSel = munis.every(m => selectedRef.current.includes(m))
        setSelected(prev =>
          allSel ? prev.filter(m => !munis.includes(m)) : [...new Set([...prev, ...munis])]
        )
      }

    } else {
      // Municipality level — toggle individual municipality
      const muniName = props.NAME_2 ?? ""
      const distName = props.NAME_1 ?? ""
      if (!muniName) return
      tooltip = `<strong>${muniName}</strong><br/><span style="font-size:11px;color:#6b7280">${distName}</span>`
      handleClick = () =>
        setSelected(prev =>
          prev.includes(muniName) ? prev.filter(m => m !== muniName) : [...prev, muniName]
        )
    }

    path.on({
      click:     handleClick,
      mouseover: () => path.setStyle({ fillOpacity: 0.35, weight: weight + 0.8, color: "#be123c" }),
      mouseout:  () => path.setStyle(styleFeature(feature)),
    })
    path.bindTooltip(tooltip, { permanent: false, direction: "top" })
  }

  if (!activeData) return null

  return (
    <GeoJSONLayer
      key={`${activeLevel}-${selected.join("|")}`}
      data={activeData}
      style={styleFeature}
      onEachFeature={onEachFeature}
    />
  )
}

// ─── Main component ──────────────────────────────────────────────────────────

interface Props {
  selectedDistricts: string[]
  onConfirm: (locations: string[]) => void
  onClose: () => void
}

export function MapSearch({ selectedDistricts, onConfirm, onClose }: Props) {
  const [selected, setSelected]           = useState<string[]>(selectedDistricts)
  const [expandedDistricts, setExpanded]  = useState<string[]>([])
  const [searchInput, setSearchInput]     = useState("")
  const [showSearch, setShowSearch]       = useState(false)
  const [zoomLevel, setZoomLevel]         = useState<ZoomLevel>("regions")

  const totalSelected = selected.length

  const toggleMuni = (name: string) =>
    setSelected(prev => prev.includes(name) ? prev.filter(d => d !== name) : [...prev, name])

  const toggleDistrict = (district: string) => {
    const munis = PT_LOCATIONS[district] ?? []
    const allSel = munis.every(m => selected.includes(m))
    setSelected(prev =>
      allSel ? prev.filter(m => !munis.includes(m)) : [...new Set([...prev, ...munis])]
    )
  }

  const toggleExpand = (district: string) =>
    setExpanded(prev =>
      prev.includes(district) ? prev.filter(d => d !== district) : [...prev, district]
    )

  const selectionByDistrict = useMemo(() => {
    const map: Record<string, number> = {}
    for (const [district, munis] of Object.entries(PT_LOCATIONS)) {
      map[district] = munis.filter(m => selected.includes(m)).length
    }
    return map
  }, [selected])

  const searchResults = useMemo<{
    munis: { municipality: string; district: string }[]
    districts: string[]
  }>(() => {
    if (searchInput.length < 1) return { munis: [], districts: [] }
    const q = searchInput.toLowerCase()
    return {
      munis: ALL_MUNICIPALITIES.filter(({ municipality, district }) =>
        municipality.toLowerCase().includes(q) || district.toLowerCase().includes(q)
      ).slice(0, 10),
      districts: Object.keys(PT_LOCATIONS).filter(d => d.toLowerCase().includes(q)),
    }
  }, [searchInput])

  return (
    <div className="fixed inset-0 z-200 bg-white flex flex-col">

      {/* ── Header ── */}
      <div className="relative z-1100 flex items-center gap-4 px-6 py-3 border-b border-gray-200 bg-white shrink-0 shadow-sm">
        <h2 className="text-base font-semibold text-gray-900 whitespace-nowrap hidden sm:block">
          Selecionar zonas
        </h2>

        <div className="flex-1 relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={searchInput}
            onFocus={() => setShowSearch(true)}
            onBlur={() => setTimeout(() => setShowSearch(false), 150)}
            onChange={e => setSearchInput(e.target.value)}
            placeholder="Zona, cidade, distrito..."
            className="w-full h-9 pl-9 pr-4 rounded-full border border-gray-300 text-sm focus:outline-none focus:border-rose-400 bg-gray-50"
          />
          {showSearch && searchInput.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl z-50 max-h-64 overflow-y-auto">
              {searchResults.districts.length > 0 && (
                <>
                  <div className="px-3 py-1.5 text-[10px] font-semibold text-gray-400 uppercase tracking-wider bg-gray-50">Distritos</div>
                  {searchResults.districts.map(d => (
                    <button key={d} onMouseDown={() => { toggleDistrict(d); setSearchInput("") }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-rose-50 hover:text-rose-700 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-rose-400 shrink-0" />
                      <span className="font-medium">{d}</span>
                      <span className="text-xs text-gray-400 ml-auto">{PT_LOCATIONS[d]?.length} municípios</span>
                    </button>
                  ))}
                </>
              )}
              {searchResults.munis.length > 0 && (
                <>
                  <div className="px-3 py-1.5 text-[10px] font-semibold text-gray-400 uppercase tracking-wider bg-gray-50">Municípios</div>
                  {searchResults.munis.map(({ municipality, district }) => (
                    <button key={`${district}-${municipality}`}
                      onMouseDown={() => { toggleMuni(municipality); setSearchInput("") }}
                      className={`w-full text-left px-4 py-2 text-sm flex items-center gap-2 hover:bg-rose-50 hover:text-rose-700 ${selected.includes(municipality) ? "bg-rose-50 text-rose-700" : "text-gray-700"}`}>
                      <MapPin className="w-3.5 h-3.5 shrink-0 opacity-50" />
                      <span>{municipality}</span>
                      <span className="text-xs text-gray-400 ml-auto">{district}</span>
                      {selected.includes(municipality) && <span className="text-rose-500">✓</span>}
                    </button>
                  ))}
                </>
              )}
              {!searchResults.munis.length && !searchResults.districts.length && (
                <p className="px-4 py-3 text-sm text-gray-500">Sem resultados para "{searchInput}"</p>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 ml-auto shrink-0">
          {totalSelected > 0 && (
            <Button onClick={() => onConfirm(selected)} className="bg-rose-600 hover:bg-rose-700 text-white gap-2">
              <MapPin className="w-4 h-4" />
              Ver animais ({totalSelected})
            </Button>
          )}
          <button onClick={onClose} className="text-sm text-gray-500 hover:text-gray-800 px-3 py-1.5">
            Cancelar
          </button>
        </div>
      </div>

      {/* ── Selected tags ── */}
      {totalSelected > 0 && (
        <div className="flex flex-wrap items-center gap-2 px-6 py-2 border-b border-gray-100 bg-rose-50 shrink-0">
          <span className="text-xs text-gray-500 shrink-0">Selecionado:</span>
          {selected.slice(0, 8).map(loc => (
            <span key={loc} className="flex items-center gap-1 px-2.5 py-0.5 bg-white border border-rose-300 text-rose-700 text-xs rounded-full font-medium">
              {loc}
              <button onClick={() => toggleMuni(loc)} className="hover:text-rose-900 text-sm leading-none">×</button>
            </span>
          ))}
          {selected.length > 8 && <span className="text-xs text-rose-600 font-medium">+{selected.length - 8} mais</span>}
          <button onClick={() => setSelected([])} className="text-xs text-gray-400 hover:text-gray-600 underline ml-1 shrink-0">
            Limpar tudo
          </button>
        </div>
      )}

      {/* ── Map + Sidebar ── */}
      <div className="flex flex-1 overflow-hidden">

        {/* Map */}
        <div className="flex-1 relative">
          <MapContainer
            center={PORTUGAL_CENTER}
            zoom={6}
            minZoom={5}
            maxZoom={14}
            style={{ height: "100%", width: "100%" }}
            zoomControl
            dragging
            scrollWheelZoom
            touchZoom
            doubleClickZoom
          >
            <MapInteractionSetup />
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <ZoomAwareLayers
              selected={selected}
              setSelected={setSelected}
              onZoomLevelChange={setZoomLevel}
            />
          </MapContainer>

          {/* Zoom level badge */}
          <div className="absolute top-3 left-3 z-400 pointer-events-none">
            <div className="flex items-center gap-1.5 bg-white/95 shadow-md border border-gray-200 rounded-full px-3 py-1.5">
              <Layers className="w-3.5 h-3.5 text-rose-500" />
              <span className="text-xs font-semibold text-gray-700">{getLevelLabel(zoomLevel)}</span>
            </div>
          </div>

          {/* Usage hint */}
          <div className="absolute bottom-4 left-3 z-400 pointer-events-none">
            <div className="bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2 shadow-md border border-gray-200 text-xs text-gray-500 space-y-0.5">
              <p>🖱️ <strong>Arrastar</strong> — mover o mapa</p>
              <p>🔍 <strong>Scroll</strong> — zoom (muda a camada)</p>
              <p>👆 <strong>Clicar</strong> — selecionar zona</p>
            </div>
          </div>
        </div>

        {/* ── Sidebar ── */}
        <div className="w-60 border-l border-gray-200 bg-white overflow-y-auto shrink-0 hidden md:flex flex-col">
          <div className="p-3 border-b border-gray-100 bg-gray-50 sticky top-0 z-10">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Portugal — Distritos</p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {Object.entries(PT_LOCATIONS).map(([district, munis]) => {
              const count  = selectionByDistrict[district] ?? 0
              const allSel = count === munis.length
              const expanded = expandedDistricts.includes(district)

              return (
                <div key={district} className="border-b border-gray-100 last:border-0">
                  <div className="flex items-center gap-1 pr-2">
                    <button onClick={() => toggleExpand(district)}
                      className="flex-1 flex items-center gap-2 px-3 py-2.5 text-left hover:bg-gray-50 transition-colors">
                      {expanded
                        ? <ChevronDown  className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        : <ChevronRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />}
                      <span className={`text-sm font-medium ${count > 0 ? "text-rose-700" : "text-gray-700"}`}>
                        {district}
                      </span>
                      {count > 0 && (
                        <span className="ml-auto text-xs bg-rose-100 text-rose-600 font-semibold px-1.5 py-0.5 rounded-full">
                          {count}
                        </span>
                      )}
                    </button>
                    <button onClick={() => toggleDistrict(district)}
                      title={allSel ? "Desselecionar" : "Selecionar todo o distrito"}
                      className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                        allSel ? "bg-rose-600 border-rose-600" : count > 0 ? "bg-rose-200 border-rose-400" : "border-gray-300 hover:border-rose-400"
                      }`}>
                      {(allSel || count > 0) && (
                        <span className="text-white text-[10px] leading-none font-bold">{allSel ? "✓" : "−"}</span>
                      )}
                    </button>
                  </div>

                  {expanded && (
                    <div className="pb-1 bg-gray-50">
                      {munis.map(muni => {
                        const isSel = selected.includes(muni)
                        return (
                          <button key={muni} onClick={() => toggleMuni(muni)}
                            className={`w-full text-left px-8 py-1.5 text-sm flex items-center gap-2 transition-colors ${
                              isSel ? "text-rose-700 font-medium bg-rose-50" : "text-gray-600 hover:text-rose-600 hover:bg-white"
                            }`}>
                            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isSel ? "bg-rose-500" : "bg-gray-300"}`} />
                            {muni}
                            {isSel && <X className="w-3 h-3 ml-auto text-rose-400" />}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
