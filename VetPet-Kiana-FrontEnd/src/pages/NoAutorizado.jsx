import { Link } from 'react-router-dom'
import { ShieldOff } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function NoAutorizado() {
  return (
    <div className="flex flex-col items-center justify-center text-center py-24 gap-4">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-status-cancelada-bg text-status-cancelada">
        <ShieldOff size={28} />
      </div>
      <h1 className="font-display text-3xl text-teal-900">Acceso no autorizado</h1>
      <p className="text-ink-500 max-w-md">
        Tu rol actual no cuenta con permisos para ver esta sección de VetPet-Kiana.
      </p>
      <Button asChild>
        <Link to="/">Volver al inicio</Link>
      </Button>
    </div>
  )
}
