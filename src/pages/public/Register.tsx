import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useForm, Controller } from "react-hook-form"
import { Loader2, AlertCircle, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { PasswordStrengthInput, VALIDAR_FORCA } from "@/components/ui/password-strength-input"
import { PhoneInput, CountrySelect } from "@/components/ui/phone-input"
import { PawHeartLogo } from "@/components/common/PawHeartLogo"
import { registerUser } from "@/services/auth.service"

interface RegisterForm {
  name: string
  email: string
  phone: string
  address: string
  cep: string
  city: string
  country: string
  password: string
  confirmPassword: string
}

export default function Register() {
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const { register, handleSubmit, watch, setValue, control, formState: { errors } } = useForm<RegisterForm>({
    defaultValues: { country: "Portugal" },
  })
  const password = watch("password")

  const onSubmit = async (data: RegisterForm) => {
    setIsSubmitting(true)
    setError(null)
    try {
      await registerUser(data.email, data.password, {
        name: data.name,
        phone: data.phone,
        address: `${data.address}, ${data.cep}, ${data.city}, ${data.country}`,
      })
      setSuccess(true)
      setTimeout(() => navigate("/"), 1500)
    } catch (err: unknown) {
      const code = (err as { code?: string }).code
      if (code === "auth/email-already-in-use") {
        setError("Este e-mail já está registado. Por favor, faça login.")
      } else {
        setError("Erro ao criar conta. Tente novamente.")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-linear-to-br from-rose-50 to-pink-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md p-8 text-center border-gray-200">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Conta criada com sucesso!</h2>
          <p className="text-gray-600">A redirecionar...</p>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-rose-50 to-pink-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 border-gray-200">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <PawHeartLogo className="w-10 h-10 text-rose-500" />
            <span className="text-xl font-bold text-rose-600">PetCare</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Criar conta</h1>
          <p className="text-gray-600">Junte-se a nós e ajude a salvar vidas</p>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome completo</Label>
            <Input
              id="name"
              {...register("name", { required: "Campo obrigatório", minLength: { value: 3, message: "Mínimo 3 caracteres" } })}
              placeholder="O seu nome completo"
              className={errors.name ? "border-red-500" : ""}
            />
            {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              type="email"
              {...register("email", {
                required: "Campo obrigatório",
                pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: "E-mail inválido" },
              })}
              placeholder="seuemail@exemplo.com"
              className={errors.email ? "border-red-500" : ""}
            />
            {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>Telefone</Label>
            <input type="hidden" {...register("phone", { required: "Campo obrigatório" })} />
            <PhoneInput
              onChange={v => setValue("phone", v, { shouldValidate: true })}
              error={!!errors.phone}
            />
            {errors.phone && <p className="text-sm text-red-500">{errors.phone.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Morada</Label>
            <Input
              id="address"
              {...register("address", { required: "Campo obrigatório" })}
              placeholder="Rua Exemplo, Nº 10"
              className={errors.address ? "border-red-500" : ""}
            />
            {errors.address && <p className="text-sm text-red-500">{errors.address.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cep">Código Postal</Label>
              <Input
                id="cep"
                {...register("cep", { required: "Campo obrigatório" })}
                placeholder="0000-000"
                className={errors.cep ? "border-red-500" : ""}
              />
              {errors.cep && <p className="text-sm text-red-500">{errors.cep.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">Cidade</Label>
              <Input
                id="city"
                {...register("city", { required: "Campo obrigatório" })}
                placeholder="Lisboa"
                className={errors.city ? "border-red-500" : ""}
              />
              {errors.city && <p className="text-sm text-red-500">{errors.city.message}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label>País</Label>
            <Controller
              name="country"
              control={control}
              rules={{ required: "Campo obrigatório" }}
              render={({ field }) => (
                <CountrySelect value={field.value} onChange={field.onChange} error={!!errors.country} />
              )}
            />
            {errors.country && <p className="text-sm text-red-500">{errors.country.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Palavra-passe</Label>
            <PasswordStrengthInput
              id="password"
              placeholder="••••••••"
              error={!!errors.password}
              {...register("password", {
                required: "Campo obrigatório",
                validate: VALIDAR_FORCA,
              })}
            />
            {errors.password && <p className="text-sm text-red-500">{errors.password.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirmar palavra-passe</Label>
            <Input
              id="confirmPassword"
              type="password"
              {...register("confirmPassword", {
                required: "Campo obrigatório",
                validate: v => v === password || "As palavras-passe não coincidem",
              })}
              placeholder="••••••••"
              className={errors.confirmPassword ? "border-red-500" : ""}
            />
            {errors.confirmPassword && <p className="text-sm text-red-500">{errors.confirmPassword.message}</p>}
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-rose-600 hover:bg-rose-700 text-white py-5"
          >
            {isSubmitting ? (
              <><Loader2 className="w-5 h-5 mr-2 animate-spin" />A criar conta...</>
            ) : "Criar conta"}
          </Button>
        </form>

        <div className="mt-6 text-center space-y-3">
          <p className="text-sm text-gray-600">
            Já tem uma conta?{" "}
            <Link to="/login" className="text-rose-600 hover:text-rose-700 font-medium">Entrar</Link>
          </p>
          <Link to="/" className="block text-sm text-gray-500 hover:text-gray-700">
            Voltar à página inicial
          </Link>
        </div>
      </Card>
    </div>
  )
}
