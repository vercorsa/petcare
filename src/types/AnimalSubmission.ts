export interface AnimalSubmission {
  id?: string
  name: string
  species: string
  age: number
  size: "Pequeno" | "Médio" | "Grande"
  location: string
  description: string
  imageUrl: string
  contactName: string
  contactEmail: string
  contactPhone: string
  userId: string
  submittedAt: string
  status: "Pendente" | "Aprovado" | "Rejeitado"
}