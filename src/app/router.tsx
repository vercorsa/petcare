import { createBrowserRouter } from "react-router-dom"
import { MainLayout } from "@/components/layout/MainLayout"
import { AdminLayout } from "@/components/admin/AdminLayout"
import { AdminGuard } from "@/components/admin/AdminGuard"
import Home from "@/pages/public/Home"
import AnimalDetails from "@/pages/public/animal-details"
import AdoptionForm from "@/pages/public/AdoptionForm"
import Candidaturas from "@/pages/public/Candidaturas"
import Login from "@/pages/public/Login"
import Register from "@/pages/public/Register"
import AdminLogin from "@/pages/admin/AdminLogin"
import Dashboard, { dashboardLoader } from "@/pages/admin/Dashboard"
import AdminAnimals from "@/pages/admin/AdminAnimals"
import AdminApplications from "@/pages/admin/AdminApplications"
import AdminSubmissions from "@/pages/admin/AdminSubmissions"
import SubmeterAnimal from "@/pages/public/SubmeterAnimal"
import { RouteError } from "@/components/common/RouteError"
import {
  homeLoader,
  animalDetailsLoader,
  adoptionLoader,
  candidaturasLoader,
  submeterAnimalLoader,
} from "@/loaders/animals.loaders"

function GlobalLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-muted-foreground text-sm">A carregar...</p>
    </div>
  )
}

export const router = createBrowserRouter([
  { path: "/login",    element: <Login />,      HydrateFallback: GlobalLoader },
  { path: "/register", element: <Register />,   HydrateFallback: GlobalLoader },
  { path: "/admin",    element: <AdminLogin />,  HydrateFallback: GlobalLoader },
  {
    element: <AdminGuard />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { path: "/admin/dashboard",    element: <Dashboard />,         loader: dashboardLoader },
          { path: "/admin/animals",      element: <AdminAnimals /> },
          { path: "/admin/applications", element: <AdminApplications /> },
          { path: "/admin/submissions",  element: <AdminSubmissions /> },
        ],
      },
    ],
  },
  {
    element: <MainLayout />,
    errorElement: <RouteError />,
    HydrateFallback: GlobalLoader,
    children: [
      { path: "/",              element: <Home />,          loader: homeLoader },
      { path: "/animal/:id",    element: <AnimalDetails />, loader: animalDetailsLoader },
      { path: "/adotar/:id",    element: <AdoptionForm />,  loader: adoptionLoader },
      { path: "/candidaturas",     element: <Candidaturas />,    loader: candidaturasLoader },
      { path: "/submeter-animal",  element: <SubmeterAnimal />,  loader: submeterAnimalLoader },
    ],
  },
])
