import { useState } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select"

export const COUNTRIES = [
  { code: "PT", name: "Portugal",               dial: "+351" },
  { code: "BR", name: "Brasil",                 dial: "+55"  },
  { code: "AO", name: "Angola",                 dial: "+244" },
  { code: "MZ", name: "Moçambique",             dial: "+258" },
  { code: "CV", name: "Cabo Verde",             dial: "+238" },
  { code: "ST", name: "São Tomé e Príncipe",    dial: "+239" },
  { code: "GW", name: "Guiné-Bissau",           dial: "+245" },
  { code: "TL", name: "Timor-Leste",            dial: "+670" },
  { code: "DE", name: "Alemanha",               dial: "+49"  },
  { code: "AR", name: "Argentina",              dial: "+54"  },
  { code: "AU", name: "Austrália",              dial: "+61"  },
  { code: "AT", name: "Áustria",                dial: "+43"  },
  { code: "BE", name: "Bélgica",                dial: "+32"  },
  { code: "CA", name: "Canadá",                 dial: "+1"   },
  { code: "CL", name: "Chile",                  dial: "+56"  },
  { code: "CN", name: "China",                  dial: "+86"  },
  { code: "CO", name: "Colômbia",               dial: "+57"  },
  { code: "KR", name: "Coreia do Sul",          dial: "+82"  },
  { code: "DK", name: "Dinamarca",              dial: "+45"  },
  { code: "AE", name: "Emirados Árabes Unidos", dial: "+971" },
  { code: "ES", name: "Espanha",                dial: "+34"  },
  { code: "US", name: "Estados Unidos",         dial: "+1"   },
  { code: "FI", name: "Finlândia",              dial: "+358" },
  { code: "FR", name: "França",                 dial: "+33"  },
  { code: "GR", name: "Grécia",                 dial: "+30"  },
  { code: "NL", name: "Holanda",                dial: "+31"  },
  { code: "HU", name: "Hungria",                dial: "+36"  },
  { code: "IN", name: "Índia",                  dial: "+91"  },
  { code: "IE", name: "Irlanda",                dial: "+353" },
  { code: "IT", name: "Itália",                 dial: "+39"  },
  { code: "JP", name: "Japão",                  dial: "+81"  },
  { code: "MX", name: "México",                 dial: "+52"  },
  { code: "NO", name: "Noruega",                dial: "+47"  },
  { code: "NZ", name: "Nova Zelândia",          dial: "+64"  },
  { code: "PE", name: "Peru",                   dial: "+51"  },
  { code: "PL", name: "Polónia",                dial: "+48"  },
  { code: "GB", name: "Reino Unido",            dial: "+44"  },
  { code: "CZ", name: "República Checa",        dial: "+420" },
  { code: "RO", name: "Roménia",                dial: "+40"  },
  { code: "RU", name: "Rússia",                 dial: "+7"   },
  { code: "CH", name: "Suíça",                  dial: "+41"  },
  { code: "SE", name: "Suécia",                 dial: "+46"  },
  { code: "ZA", name: "África do Sul",          dial: "+27"  },
  { code: "TR", name: "Turquia",                dial: "+90"  },
  { code: "UA", name: "Ucrânia",                dial: "+380" },
  { code: "VE", name: "Venezuela",              dial: "+58"  },
]

function FlagImg({ code, name }: { code: string; name: string }) {
  return (
    <img
      src={`https://flagcdn.com/w20/${code.toLowerCase()}.png`}
      srcSet={`https://flagcdn.com/w40/${code.toLowerCase()}.png 2x`}
      width={20}
      height={15}
      alt={name}
      className="rounded-sm object-cover shrink-0"
    />
  )
}

interface PhoneInputProps {
  onChange?: (value: string) => void
  error?: boolean
}

export function PhoneInput({ onChange, error }: PhoneInputProps) {
  const [country, setCountry] = useState(COUNTRIES[0])
  const [number, setNumber] = useState("")

  function emit(c: typeof country, n: string) {
    onChange?.(`${c.dial} ${n}`)
  }

  return (
    <div className={`flex rounded-md border overflow-hidden focus-within:ring-1 focus-within:ring-ring ${error ? "border-red-500" : "border-input"}`}>
      <Select
        value={country.code}
        onValueChange={code => {
          const c = COUNTRIES.find(x => x.code === code)!
          setCountry(c)
          emit(c, number)
        }}
      >
        <SelectTrigger className="w-24 shrink-0 rounded-none border-0 border-r bg-muted/40 focus:ring-0 gap-1.5 px-2">
          <span style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.875rem" }}>
            <FlagImg code={country.code} name={country.name} />
            {country.dial}
          </span>
        </SelectTrigger>
        <SelectContent className="max-h-72">
          {COUNTRIES.map(c => (
            <SelectItem key={c.code} value={c.code}>
              <span className="flex items-center gap-2">
                <FlagImg code={c.code} name={c.name} />
                <span>{c.name}</span>
                <span className="text-muted-foreground text-xs">({c.dial})</span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <input
        type="tel"
        value={number}
        onChange={e => {
          setNumber(e.target.value)
          emit(country, e.target.value)
        }}
        placeholder="912 000 000"
        className="flex-1 min-w-0 px-3 py-1 text-sm bg-transparent focus:outline-none"
      />
    </div>
  )
}

interface CountrySelectProps {
  value?: string
  onChange?: (value: string) => void
  error?: boolean
}

export function CountrySelect({ value, onChange, error }: CountrySelectProps) {
  const selected = COUNTRIES.find(c => c.name === value) ?? COUNTRIES[0]

  return (
    <Select value={selected.code} onValueChange={code => {
      const c = COUNTRIES.find(x => x.code === code)!
      onChange?.(c.name)
    }}>
      <SelectTrigger className={error ? "border-red-500" : ""}>
        <span style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.875rem" }}>
          <FlagImg code={selected.code} name={selected.name} />
          {selected.name}
        </span>
      </SelectTrigger>
      <SelectContent className="max-h-72">
        {COUNTRIES.map(c => (
          <SelectItem key={c.code} value={c.code}>
            <span className="flex items-center gap-2">
              <FlagImg code={c.code} name={c.name} />
              <span>{c.name}</span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}