import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import { ArrowLeft, Loader2, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAuth } from "@/contexts/AuthContext"
import { createSubmission } from "@/services/submissions.service"
import type { AnimalSubmission } from "@/types/AnimalSubmission"

type FormData = Omit<AnimalSubmission, "id" | "userId" | "submittedAt" | "status">

export default function SubmeterAnimal() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    defaultValues: {
      contactName: user?.name ?? "",
      contactEmail: user?.email ?? "",
      contactPhone: user?.phone ?? "",
      size: "Médio",
    },
  })

  const sizeValue = watch("size")
  const speciesValue = watch("species")

  const onSubmit = async (data: FormData) => {
    if (!user) {
      navigate("/login?from=/submeter-animal")
      return
    }
    setIsSubmitting(true)
    try {
      await createSubmission({
        ...data,
        userId: user.uid,
        submittedAt: new Date().toISOString(),
        status: "Pendente",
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
          <h2 className="text-xl font-bold text-gray-900 mb-2">Submissão Enviada!</h2>
          <p className="text-gray-600 mb-6">
            A sua submissão foi recebida e será analisada pela nossa equipa. Entraremos em
            contacto assim que possível.
          </p>
          <div className="space-y-3">
            <Button
              className="w-full bg-rose-600 hover:bg-rose-700 text-white"
              onClick={() => navigate("/")}
            >
              Explorar animais
            </Button>
            <Button
              variant="outline"
              className="w-full border-gray-300"
              onClick={() => setSuccess(false)}
            >
              Submeter outro animal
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
          <Link to="/">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Link>
        </Button>

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Colocar Animal para Adoção</h1>
          <p className="text-gray-600">
            Preencha o formulário com os dados do animal. A nossa equipa irá analisar a
            submissão e publicá-la assim que aprovada.
          </p>
        </div>

        <div className="space-y-6">
          <Card className="p-6 border-gray-200">
            <h2 className="text-base font-semibold text-gray-900 mb-5">Dados do Animal</h2>
            <form id="submit-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome do animal <span className="text-red-500">*</span></Label>
                  <Input
                    id="name"
                    {...register("name", { required: "Campo obrigatório" })}
                    placeholder="Ex: Bobi"
                    className={errors.name ? "border-red-500" : ""}
                  />
                  {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label>Espécie <span className="text-red-500">*</span></Label>
                  <Select
                    value={speciesValue}
                    onValueChange={v => setValue("species", v, { shouldValidate: true })}
                  >
                    <SelectTrigger className={errors.species ? "border-red-500" : ""}>
                      <SelectValue placeholder="Selecionar espécie" />
                    </SelectTrigger>
                    <SelectContent>
                      {["Cão", "Gato", "Coelho", "Ave", "Outro"].map(s => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <input
                    type="hidden"
                    {...register("species", { required: "Campo obrigatório" })}
                  />
                  {errors.species && <p className="text-sm text-red-500">{errors.species.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="age">Idade (anos) <span className="text-red-500">*</span></Label>
                  <Input
                    id="age"
                    type="number"
                    min={0}
                    max={30}
                    {...register("age", { required: "Campo obrigatório", valueAsNumber: true, min: 0 })}
                    className={errors.age ? "border-red-500" : ""}
                  />
                  {errors.age && <p className="text-sm text-red-500">{errors.age.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label>Porte <span className="text-red-500">*</span></Label>
                  <Select
                    value={sizeValue}
                    onValueChange={v => setValue("size", v as AnimalSubmission["size"])}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {["Pequeno", "Médio", "Grande"].map(s => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Localização <span className="text-red-500">*</span></Label>
                <Input
                  id="location"
                  {...register("location", { required: "Campo obrigatório" })}
                  placeholder="Ex: Lisboa, Portugal"
                  className={errors.location ? "border-red-500" : ""}
                />
                {errors.location && <p className="text-sm text-red-500">{errors.location.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="imageUrl">URL da fotografia <span className="text-red-500">*</span></Label>
                <Input
                  id="imageUrl"
                  type="url"
                  {...register("imageUrl", {
                    required: "Campo obrigatório",
                    validate: v => /^https?:\/\//i.test(v) || "O URL deve começar com https://",
                  })}
                  placeholder="https://..."
                  className={errors.imageUrl ? "border-red-500" : ""}
                />
                <p className="text-xs text-gray-500">Cole o endereço de uma fotografia do animal (Google Fotos, Imgur, etc.)</p>
                {errors.imageUrl && <p className="text-sm text-red-500">{errors.imageUrl.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descrição <span className="text-red-500">*</span></Label>
                <textarea
                  id="description"
                  {...register("description", { required: "Campo obrigatório" })}
                  placeholder="Descreva o animal — temperamento, história, necessidades especiais..."
                  rows={4}
                  className={`w-full rounded-md border px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-rose-500 ${
                    errors.description ? "border-red-500" : "border-input"
                  }`}
                />
                {errors.description && <p className="text-sm text-red-500">{errors.description.message}</p>}
              </div>
            </form>
          </Card>

          <Card className="p-6 border-gray-200">
            <h2 className="text-base font-semibold text-gray-900 mb-5">Dados de Contacto</h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="contactName">Nome completo <span className="text-red-500">*</span></Label>
                <Input
                  id="contactName"
                  form="submit-form"
                  {...register("contactName", { required: "Campo obrigatório" })}
                  className={errors.contactName ? "border-red-500" : ""}
                />
                {errors.contactName && <p className="text-sm text-red-500">{errors.contactName.message}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="contactEmail">E-mail <span className="text-red-500">*</span></Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    form="submit-form"
                    {...register("contactEmail", { required: "Campo obrigatório" })}
                    className={errors.contactEmail ? "border-red-500" : ""}
                  />
                  {errors.contactEmail && <p className="text-sm text-red-500">{errors.contactEmail.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactPhone">Telefone <span className="text-red-500">*</span></Label>
                  <Input
                    id="contactPhone"
                    form="submit-form"
                    {...register("contactPhone", { required: "Campo obrigatório" })}
                    placeholder="+351 912 000 000"
                    className={errors.contactPhone ? "border-red-500" : ""}
                  />
                  {errors.contactPhone && <p className="text-sm text-red-500">{errors.contactPhone.message}</p>}
                </div>
              </div>
            </div>
          </Card>

          <Button
            form="submit-form"
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-rose-600 hover:bg-rose-700 text-white py-6"
          >
            {isSubmitting ? (
              <><Loader2 className="w-5 h-5 mr-2 animate-spin" />A enviar...</>
            ) : "Enviar para análise"}
          </Button>

          <Card className="p-4 bg-blue-50 border-blue-100">
            <p className="text-sm text-gray-700">
              <strong>Nota:</strong> Após enviar, a nossa equipa analisará os dados e entrará
              em contacto pelo e-mail ou telefone indicados para confirmar os detalhes antes
              de publicar o animal na plataforma.
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}