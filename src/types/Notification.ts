export interface Notification {
  id?: string
  userId: string
  type: "candidatura_aprovada" | "candidatura_rejeitada"
  message: string
  animalName: string
  animalImage: string
  applicationId: string
  date: string
  read: boolean
}