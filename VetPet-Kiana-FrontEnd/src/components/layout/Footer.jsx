import { MapPin, Phone, Clock, Mail } from 'lucide-react'
import { LogoVetPet } from '@/components/common/LogoVetPet'

export function Footer() {
  return (
    <footer className="mt-16 border-t border-mint-200 bg-teal-900 text-mint-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <LogoVetPet className="h-8 w-8" />
            <p className="font-display text-lg text-white">VetPet-Kiana</p>
          </div>
          <p className="text-sm text-mint-200/80">
            Agendamiento y administración integral de servicios médicos y de grooming para
            el bienestar de mascotas.
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold text-white mb-3">Ubicación</p>
          <p className="flex items-start gap-2 text-sm text-mint-200/80">
            <MapPin size={16} className="mt-0.5 shrink-0" />
            San José, Costa Rica — 200 metros norte de la Plaza de la Cultura
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold text-white mb-3">Horario de atención</p>
          <p className="flex items-start gap-2 text-sm text-mint-200/80">
            <Clock size={16} className="mt-0.5 shrink-0" />
            Lunes a sábado, según horario general del establecimiento
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold text-white mb-3">Contacto</p>
          <p className="flex items-center gap-2 text-sm text-mint-200/80 mb-1">
            <Phone size={16} /> +506 2222-3344
          </p>
          <p className="flex items-center gap-2 text-sm text-mint-200/80">
            <Mail size={16} /> contacto@vetpetkiana.cr
          </p>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-mint-200/60">
        © {new Date().getFullYear()} VetPet-Kiana. Proyecto académico UTN — Gestión de Citas.
      </div>
    </footer>
  )
}
