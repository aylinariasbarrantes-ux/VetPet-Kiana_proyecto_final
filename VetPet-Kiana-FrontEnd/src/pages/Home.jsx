import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import {
  Stethoscope,
  Scissors,
  Smile,
  ArrowRight,
  CalendarCheck,
  Users2,
  ShieldCheck,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { GoogleMapEmbed } from '@/components/common/GoogleMapEmbed'
import { LogoVetPet } from '@/components/common/LogoVetPet'
import { useAuth } from '@/context/AuthContext'
import { serviciosService } from '@/services/servicios.service'
import { imageUrl } from '@/lib/api'
import { formatColones } from '@/lib/utils'

const CATALOGOS = [
  {
    icono: Stethoscope,
    titulo: 'Medicina veterinaria general',
    descripcion: 'Valoración clínica, revisión de constantes vitales y diagnóstico preliminar.',
  },
  {
    icono: Scissors,
    titulo: 'Grooming y estética canina',
    descripcion: 'Baño especializado, corte de raza o tijera, secado y cepillado profesional.',
  },
  {
    icono: Smile,
    titulo: 'Odontología y dermatología',
    descripcion: 'Profilaxis dental por ultrasonido y tratamientos con champú medicado.',
  },
]

const FLUJO = [
  { paso: '01', texto: 'Selecciona al cliente y su mascota.' },
  { paso: '02', texto: 'Escoge el servicio médico o de grooming.' },
  { paso: '03', texto: 'Agrega complementos opcionales si lo deseas.' },
  { paso: '04', texto: 'El sistema calcula costo y duración automáticamente.' },
  { paso: '05', texto: 'Elige empleado y horario disponible en tiempo real.' },
]

export default function Home() {
  const { estaAutenticado, esCliente } = useAuth()
  const [servicios, setServicios] = useState([])

  useEffect(() => {
    serviciosService
      .listarActivos()
      .then((r) => setServicios((r.data || []).slice(0, 3)))
      .catch(() => setServicios([]))
  }, [])

  return (
    <div className="flex flex-col gap-20">
      {/* Hero */}
      <section className="grid gap-10 lg:grid-cols-2 items-center pt-4">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-teal-600 bg-mint-100 px-3 py-1 rounded-full mb-4">
            <LogoVetPet className="h-4 w-4" /> Clínica VetPet-Kiana
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-teal-900 leading-tight">
            Salud, estética y bienestar integral para tu mascota, en una sola agenda.
          </h1>
          <p className="text-ink-500 mt-4 text-base sm:text-lg max-w-xl">
            Coordinamos en tiempo real la disponibilidad de nuestro equipo veterinario y de grooming, evitando
            sobreposición de citas y respetando siempre el horario de atención de la clínica.
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            {!estaAutenticado && (
              <Button size="lg" asChild>
                <Link to="/registro">Crear cuenta de cliente <ArrowRight size={16} /></Link>
              </Button>
            )}
            {estaAutenticado && esCliente && (
              <Button size="lg" asChild>
                <Link to="/mis-citas">Ver mis citas <ArrowRight size={16} /></Link>
              </Button>
            )}
            <Button size="lg" variant="outline" asChild>
              <Link to="/servicios">Explorar servicios</Link>
            </Button>
          </div>
          <div className="flex flex-wrap gap-6 mt-8 text-sm text-ink-500">
            <span className="flex items-center gap-2"><ShieldCheck size={16} className="text-teal-600" /> Disponibilidad verificada</span>
            <span className="flex items-center gap-2"><Users2 size={16} className="text-teal-600" /> Equipo especializado</span>
            <span className="flex items-center gap-2"><CalendarCheck size={16} className="text-teal-600" /> Sin traslapes de horario</span>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-4 bg-gradient-to-br from-mint-300 to-teal-300 rounded-[2rem] blur-2xl opacity-40" />
          <Card className="relative overflow-hidden">
            <CardContent className="p-0">
              <div className="bg-teal-800 text-mint-100 px-6 py-5 flex items-center gap-3">
                <LogoVetPet className="h-10 w-10" />
                <div>
                  <p className="font-display text-lg text-white">Flujo principal de una cita</p>
                  <p className="text-xs text-mint-200/80">Automatizado y validado en tiempo real</p>
                </div>
              </div>
              <ol className="p-6 flex flex-col gap-4">
                {FLUJO.map((f) => (
                  <li key={f.paso} className="flex items-start gap-3">
                    <span className="font-display text-teal-500 text-lg w-8 shrink-0">{f.paso}</span>
                    <span className="text-sm text-ink-700 pt-0.5">{f.texto}</span>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Catálogos */}
      <section>
        <p className="text-xs font-semibold uppercase tracking-wide text-teal-600 mb-2">Nuestras áreas</p>
        <h2 className="font-display text-2xl sm:text-3xl text-teal-900 mb-6">Un solo lugar para el bienestar animal</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATALOGOS.map(({ icono: Icon, titulo, descripcion }) => (
            <Card key={titulo} className="h-full">
              <CardContent className="pt-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-mint-100 text-teal-700 mb-4">
                  <Icon size={20} />
                </div>
                <p className="font-semibold text-ink-900 mb-1">{titulo}</p>
                <p className="text-sm text-ink-500">{descripcion}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Servicios destacados */}
      {servicios.length > 0 && (
        <section>
          <div className="flex items-end justify-between mb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-teal-600 mb-2">Servicios activos</p>
              <h2 className="font-display text-2xl sm:text-3xl text-teal-900">Algunos de nuestros servicios</h2>
            </div>
            <Button variant="link" asChild>
              <Link to="/servicios">Ver todos <ArrowRight size={15} /></Link>
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {servicios.map((s) => (
              <Card key={s.id} className="overflow-hidden">
                <div className="h-36 bg-mint-100">
                  {s.imagen && (
                    <img src={imageUrl(s.imagen)} alt={s.nombre} className="h-full w-full object-cover" />
                  )}
                </div>
                <CardContent>
                  <p className="font-semibold text-ink-900">{s.nombre}</p>
                  <p className="text-sm text-ink-500 line-clamp-2 mt-1">{s.descripcion}</p>
                  <div className="flex items-center justify-between mt-3 text-sm">
                    <span className="font-semibold text-teal-700">{formatColones(s.precioBase)}</span>
                    <span className="text-ink-500">{s.duracionMinutos} min</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Ubicación */}
      <section className="grid gap-6 lg:grid-cols-2 items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-teal-600 mb-2">Visítanos</p>
          <h2 className="font-display text-2xl sm:text-3xl text-teal-900 mb-3">Clínica VetPet-Kiana</h2>
          <p className="text-ink-500 max-w-md">
            San José, Costa Rica — 200 metros norte de la Plaza de la Cultura. Contamos con parqueo para
            clientes y áreas separadas para consulta médica y grooming.
          </p>
        </div>
        <GoogleMapEmbed query="Plaza de la Cultura, San José, Costa Rica" title="Ubicación de VetPet-Kiana" />
      </section>
    </div>
  )
}
