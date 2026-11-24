import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import { Loader2, AlertCircle, Shield } from "lucide-react"
import { signInWithEmailAndPassword, signOut } from "firebase/auth"
import { ref, get } from "firebase/database"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { auth, rtdb } from "@/lib/firebase"

interface AdminForm {
  email: string
  password: string
}

export default function AdminLogin() {
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { register, handleSubmit, formState: { errors } } = useForm<AdminForm>()

  const onSubmit = async (data: AdminForm) => {
    setIsSubmitting(true)
    setError(null)
    try {
      const credential = await signInWithEmailAndPassword(auth, data.email, data.password)
      const snap = await get(ref(rtdb, `users/${credential.user.uid}`))
      const userData = snap.val()

      if (!userData?.isAdmin) {
        await signOut(auth)
        setError("Conta não tem permissões de administrador.")
        return
      }

      localStorage.setItem("petcareAdminSession", JSON.stringify({
        uid: credential.user.uid,
        expiresAt: Date.now() + 8 * 60 * 60 * 1000,
      }))
      navigate("/admin/dashboard")
    } catch (err) {
      const code = (err as { code?: string }).code
      if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
        setError("E-mail ou palavra-passe incorretos.")
      } else if (code === "auth/too-many-requests") {
        setError("Demasiadas tentativas. Tenta mais tarde.")
      } else {
        setError("Erro ao iniciar sessão. Tente novamente.")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 border-gray-700 bg-gray-800/50 backdrop-blur">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-rose-600 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-1">Painel Administrativo</h1>
          <p className="text-gray-400">PetCare</p>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-gray-300">E-mail do Administrador</Label>
            <Input
              id="email"
              type="email"
              {...register("email", { required: "Campo obrigatório" })}
              placeholder="admin@petcare.com"
              className={`bg-gray-700 border-gray-600 text-white placeholder:text-gray-400 ${errors.email ? "border-red-500" : ""}`}
            />
            {errors.email && <p className="text-sm text-red-400">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-gray-300">Palavra-passe</Label>
            <Input
              id="password"
              type="password"
              {...register("password", { required: "Campo obrigatório" })}
              placeholder="••••••••"
              className={`bg-gray-700 border-gray-600 text-white placeholder:text-gray-400 ${errors.password ? "border-red-500" : ""}`}
            />
            {errors.password && <p className="text-sm text-red-400">{errors.password.message}</p>}
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-rose-600 hover:bg-rose-700 text-white py-5"
          >
            {isSubmitting ? (
              <><Loader2 className="w-5 h-5 mr-2 animate-spin" />A entrar...</>
            ) : "Entrar no Painel"}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <button onClick={() => navigate("/")} className="text-sm text-gray-400 hover:text-gray-300">
            Voltar ao site
          </button>
        </div>
      </Card>
    </div>
  )
}