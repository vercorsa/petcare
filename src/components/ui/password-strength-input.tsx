import React, { useState, useMemo } from "react"
import { Check, Eye, EyeOff, X } from "lucide-react"

const REQUISITOS = [
  { regex: /.{8,}/,          texto: "Mínimo 8 caracteres" },
  { regex: /[0-9]/,          texto: "Pelo menos 1 número" },
  { regex: /[a-z]/,          texto: "Pelo menos 1 letra minúscula" },
  { regex: /[A-Z]/,          texto: "Pelo menos 1 letra maiúscula" },
  { regex: /[!-/:-@[-`{-~]/, texto: "Pelo menos 1 caractere especial" },
] as const

type PontuacaoForca = 0 | 1 | 2 | 3 | 4 | 5

const TEXTOS_FORCA: Record<Exclude<PontuacaoForca, 5>, string> = {
  0: "Introduza uma palavra-passe",
  1: "Palavra-passe fraca",
  2: "Palavra-passe média",
  3: "Palavra-passe forte",
  4: "Palavra-passe muito forte",
}

const CORES_BARRA = ["bg-green-200", "bg-green-300", "bg-green-400", "bg-green-500", "bg-green-600"]

export interface PasswordStrengthInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  error?: boolean
}

export const PasswordStrengthInput = React.forwardRef<HTMLInputElement, PasswordStrengthInputProps>(
  ({ error, className, onChange, ...props }, ref) => {
    const [isVisible, setIsVisible] = useState(false)
    const [inputValue, setInputValue] = useState("")

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setInputValue(e.target.value)
      onChange?.(e)
    }

    const { pontuacao, requisitos } = useMemo(() => {
      const reqs = REQUISITOS.map(r => ({
        met: r.regex.test(inputValue),
        texto: r.texto,
      }))
      return {
        pontuacao: reqs.filter(r => r.met).length as PontuacaoForca,
        requisitos: reqs,
      }
    }, [inputValue])

    return (
      <div className="space-y-2">
        {/* Campo */}
        <div className="relative">
          <input
            ref={ref}
            type={isVisible ? "text" : "password"}
            onChange={handleChange}
            aria-invalid={pontuacao < 4}
            aria-describedby="forca-palavra-passe"
            className={`flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring pr-9 ${
              error ? "border-red-500" : "border-input"
            } ${className ?? ""}`}
            {...props}
          />
          <button
            type="button"
            onClick={() => setIsVisible(v => !v)}
            aria-label={isVisible ? "Ocultar palavra-passe" : "Mostrar palavra-passe"}
            className="absolute inset-y-0 right-0 flex items-center justify-center w-9 text-muted-foreground hover:text-foreground transition-colors"
          >
            {isVisible ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        {/* Barras de força */}
        <div className="flex gap-1.5 w-full">
          {CORES_BARRA.map((cor, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full w-full transition-colors ${
                pontuacao >= i + 1 ? cor : "bg-border"
              }`}
            />
          ))}
        </div>

        {/* Label de força */}
        <p id="forca-palavra-passe" className="text-xs font-medium flex justify-between text-muted-foreground">
          <span>Deve conter:</span>
          <span className={pontuacao >= 3 ? "text-emerald-600" : pontuacao >= 1 ? "text-amber-600" : ""}>
            {TEXTOS_FORCA[Math.min(pontuacao, 4) as keyof typeof TEXTOS_FORCA]}
          </span>
        </p>

        {/* Lista de requisitos */}
        <ul className="space-y-1" aria-label="Requisitos da palavra-passe">
          {requisitos.map((req, i) => (
            <li key={i} className="flex items-center gap-2">
              {req.met
                ? <Check size={14} className="text-emerald-500 shrink-0" />
                : <X size={14} className="text-muted-foreground/60 shrink-0" />
              }
              <span className={`text-xs ${req.met ? "text-emerald-600" : "text-muted-foreground"}`}>
                {req.texto}
              </span>
            </li>
          ))}
        </ul>
      </div>
    )
  }
)

PasswordStrengthInput.displayName = "PasswordStrengthInput"

export const VALIDAR_FORCA = (v: string) => {
  const pontuacao = REQUISITOS.filter(r => r.regex.test(v)).length
  return pontuacao >= 4 || "A palavra-passe não cumpre os requisitos mínimos"
}