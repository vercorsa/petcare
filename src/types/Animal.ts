// src/types/Animal.ts
export interface Animal {
  id: string
  name: string
  age: number
  size: "Pequeno" | "Médio" | "Grande"
  description: string
  imageUrl: string

  // opcionais 
  species?: string
  location?: string
  status?: "Disponível" | "Reservado" | "Adotado"
}
