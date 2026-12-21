import { Store, Utensils, Scissors, ShoppingBasket, Wrench, HeartPulse, Coffee, BriefcaseBusiness, Shirt, Dumbbell, PawPrint, CarFront } from 'lucide-react'

export const categories = [
  { id: 'todos', label: 'Todos', icon: Store },
  { id: 'alimentacao', label: 'Alimentação', icon: Utensils },
  { id: 'barbearias', label: 'Barbearias', icon: Scissors },
  { id: 'mercados', label: 'Mercados', icon: ShoppingBasket },
  { id: 'beleza', label: 'Beleza', icon: HeartPulse },
  { id: 'cafes', label: 'Cafés', icon: Coffee },
  { id: 'servicos', label: 'Serviços', icon: BriefcaseBusiness },
  { id: 'moda', label: 'Moda', icon: Shirt },
  { id: 'automotivo', label: 'Automotivo', icon: CarFront },
  { id: 'oficinas', label: 'Oficinas', icon: Wrench },
  { id: 'fitness', label: 'Fitness', icon: Dumbbell },
  { id: 'pets', label: 'Pet shops', icon: PawPrint },
]
export const initialBusinesses = []