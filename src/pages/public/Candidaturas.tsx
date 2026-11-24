import { Link, useLoaderData } from "react-router-dom"
import { ArrowLeft, Calendar, FileText, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Application } from "@/services/applications.service"

type LoaderData = { applications: Application[] }

const statusStyles: Record<string, string> = {
  "Em análise": "bg-blue-100 text-blue-700 border-blue-200",
  Entrevista: "bg-orange-100 text-orange-700 border-orange-200",
  Aprovado: "bg-green-100 text-green-700 border-green-200",
  Recusado: "bg-red-100 text-red-700 border-red-200",
  Novo: "bg-gray-100 text-gray-700 border-gray-200",
}

const statusProgress: Record<string, string> = {
  Novo: "bg-gray-400 w-1/4",
  "Em análise": "bg-blue-500 w-1/3",
  Entrevista: "bg-orange-500 w-2/3",
  Aprovado: "bg-green-500 w-full",
  Recusado: "bg-red-500 w-full",
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("pt-PT", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}

export default function Candidaturas() {
  const { applications } = useLoaderData() as LoaderData

  return (
    <div className="bg-gray-50 py-8 min-h-[60vh]">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-8">
          <Button variant="ghost" asChild className="mb-4 text-gray-600 hover:text-gray-900">
            <Link to="/"><ArrowLeft className="w-4 h-4 mr-2" />Voltar</Link>
          </Button>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Minhas Candidaturas</h1>
          <p className="text-gray-600">Acompanhe o estado das suas candidaturas de adoção</p>
        </div>

        {applications.length === 0 ? (
          <Card className="p-12 text-center border-gray-200">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhuma candidatura</h3>
            <p className="text-gray-600 mb-6">Ainda não submeteu nenhuma candidatura de adoção.</p>
            <Button asChild className="bg-rose-600 hover:bg-rose-700 text-white">
              <Link to="/">Explorar animais</Link>
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {applications.map((app) => (
              <Card key={app.id} className="overflow-hidden border-gray-200 hover:shadow-lg transition-shadow">
                <CardContent className="p-0">
                  <div className="w-full h-48 relative">
                    <img
                      src={app.animalImage}
                      alt={app.animalName}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 right-3">
                      <Badge
                        variant="outline"
                        className={`${statusStyles[app.status] ?? statusStyles["Novo"]} backdrop-blur-sm`}
                      >
                        {app.status}
                      </Badge>
                    </div>
                  </div>

                  <div className="p-5">
                    <h3 className="font-semibold text-gray-900 mb-2">{app.animalName}</h3>
                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                      <Calendar className="w-4 h-4" />
                      <span>{formatDate(app.date)}</span>
                    </div>

                    <div className="space-y-2 mb-4 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Candidato:</span>
                        <span className="text-gray-900 text-right">{app.fullName}</span>
                      </div>
                    </div>

                    <div className="mb-4">
                      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div className={`h-full transition-all ${statusProgress[app.status] ?? statusProgress["Novo"]}`} />
                      </div>
                    </div>

                    <Button variant="outline" className="w-full border-rose-300 text-rose-600 hover:bg-rose-50">
                      <Eye className="w-4 h-4 mr-2" />
                      Ver Detalhe
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
