import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center text-center py-24 gap-4">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-mint-100 text-teal-700">
        <Compass size={28} />
      </div>
      <h1 className="font-display text-3xl text-teal-900">Página no encontrada</h1>
      <p className="text-ink-500 max-w-md">
        La dirección que buscas no existe o no tienes acceso a ella. Verifica el enlace o vuelve al inicio.
      </p>
      <Button asChild>
        <Link to="/">Volver al inicio</Link>
      </Button>
    </div>
  )
}
