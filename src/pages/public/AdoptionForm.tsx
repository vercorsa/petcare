import { useState } from "react"
import { Link, useLoaderData, useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import { ArrowLeft, Loader2, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card } from "@/components/ui/card"
import { useAuth } from "@/contexts/AuthContext"
import { createApplication } from "@/services/applications.service"
import type { Animal } from "@/types/Animal"

type LoaderData = { animal: Animal }

interface FormData {
  fullName: string
  email: string
  phone: string
  address: string
  experience: string
  reason: string
}

export default function AdoptionForm() {
  const { animal } = useLoaderData() as LoaderData
  const { user } = useAuth()
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    defaultValues: {
      fullName: user?.name ?? "",
      email: user?.email ?? "",
      phone: user?.phone ?? "",
      address: user?.address ?? "",
    },
  })

  const onSubmit = async (data: FormData) => {
    if (!user) return
    setIsSubmitting(true)
    try {
      await createApplication({
        animalId: animal.id,
        animalName: animal.name,
        animalImage: animal.imageUrl,
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        address: data.address,
        experience: data.experience,
        reason: data.reason,
        date: new Date().toISOString(),
        status: "Em análise",
        userId: user.uid,
      })
      setSuccess(true)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (success) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-4">
        <Card className="max-w-md w-full p-8 text-center border-gray-200">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Candidatura Enviada!</h2>
          <p className="text-gray-600 mb-6">
            A sua candidatura para adotar <strong>{animal.name}</strong> foi enviada com sucesso.
            Entraremos em contato em breve.
          </p>
          <div className="space-y-3">
            <Button
              className="w-full bg-rose-600 hover:bg-rose-700 text-white"
              onClick={() => navigate("/candidaturas")}
            >
              Ver as minhas candidaturas
            </Button>
            <Button variant="outline" className="w-full border-gray-300" asChild>
              <Link to={`/animal/${animal.id}`}>Voltar aos detalhes</Link>
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="bg-gray-50 py-8 min-h-[60vh]">
      <div className="container mx-auto px-4 max-w-3xl">
        <Button variant="ghost" asChild className="mb-6 text-gray-600 hover:text-gray-900">
          <Link to={`/animal/${animal.id}`}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Link>
        </Button>

        <Card className="p-6 mb-6 border-gray-200">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0">
              <img src={animal.imageUrl} alt={animal.name} className="w-full h-full object-cover" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 mb-1">Candidatura de Adoção</h1>
              <p className="text-gray-600">
                Preencha o formulário para se candidatar a adotar <strong>{animal.name}</strong>
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6 border-gray-200">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="fullName">Nome completo <span className="text-red-500">*</span></Label>
              <Input
                id="fullName"
                {...register("fullName", { required: "Campo obrigatório" })}
                placeholder="O seu nome completo"
                className={errors.fullName ? "border-red-500" : ""}
              />
              {errors.fullName && <p className="text-sm text-red-500">{errors.fullName.message}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">E-mail <span className="text-red-500">*</span></Label>
                <Input
                  id="email"
                  type="email"
                  {...register("email", { required: "Campo obrigatório" })}
                  className={errors.email ? "border-red-500" : ""}
                />
                {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Telefone <span className="text-red-500">*</span></Label>
                <Input
                  id="phone"
                  {...register("phone", { required: "Campo obrigatório" })}
                  placeholder="+351 912 000 000"
                  className={errors.phone ? "border-red-500" : ""}
                />
                {errors.phone && <p className="text-sm text-red-500">{errors.phone.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Morada <span className="text-red-500">*</span></Label>
              <Input
                id="address"
                {...register("address", { required: "Campo obrigatório" })}
                placeholder="Rua, Cidade, Código Postal"
                className={errors.address ? "border-red-500" : ""}
              />
              {errors.address && <p className="text-sm text-red-500">{errors.address.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="experience">Experiência com animais <span className="text-red-500">*</span></Label>
              <Textarea
                id="experience"
                {...register("experience", { required: "Campo obrigatório" })}
                placeholder="Descreva a sua experiência anterior com animais..."
                rows={4}
                className={errors.experience ? "border-red-500" : ""}
              />
              {errors.experience && <p className="text-sm text-red-500">{errors.experience.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="reason">Motivo da adoção <span className="text-red-500">*</span></Label>
              <Textarea
                id="reason"
                {...register("reason", { required: "Campo obrigatório" })}
                placeholder="Por que deseja adotar este animal?"
                rows={4}
                className={errors.reason ? "border-red-500" : ""}
              />
              {errors.reason && <p className="text-sm text-red-500">{errors.reason.message}</p>}
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-rose-600 hover:bg-rose-700 text-white py-6"
            >
              {isSubmitting ? (
                <><Loader2 className="w-5 h-5 mr-2 animate-spin" />A enviar candidatura...</>
              ) : "Enviar candidatura"}
            </Button>
          </form>
        </Card>

        <Card className="mt-6 p-4 bg-blue-50 border-blue-100">
          <p className="text-sm text-gray-700">
            <strong>Nota:</strong> Após enviar a sua candidatura, a nossa equipa irá analisá-la
            e entrar em contato nos próximos dias.
          </p>
        </Card>
      </div>
    </div>
  )
}
