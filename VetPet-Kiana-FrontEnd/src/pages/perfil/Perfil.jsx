import { useAuth } from '@/context/AuthContext'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/components/common/PageHeader'
import { nombreCompleto } from '@/lib/utils'
import { Mail, Phone, ShieldCheck, Briefcase } from 'lucide-react'

export default function Perfil() {
  const { usuario } = useAuth()

  if (!usuario) return null

  const filas = [
    { icono: Mail, etiqueta: 'Correo electrónico', valor: usuario.correo },
    { icono: Phone, etiqueta: 'Teléfono', valor: usuario.telefono || 'No registrado' },
    { icono: ShieldCheck, etiqueta: 'Rol', valor: usuario.rol?.nombre },
  ]

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader eyebrow="Mi cuenta" title="Perfil del usuario" description="Información registrada en VetPet-Kiana." />
      <Card>
        <CardHeader>
          <CardTitle>{nombreCompleto(usuario)}</CardTitle>
          <CardDescription>
            <Badge variant={usuario.activo ? 'success' : 'danger'}>{usuario.activo ? 'Cuenta activa' : 'Cuenta inactiva'}</Badge>
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          {filas.map(({ icono: Icon, etiqueta, valor }) => (
            <div key={etiqueta} className="flex items-center gap-3 rounded-lg bg-mint-50 px-4 py-3">
              <Icon size={18} className="text-teal-600" />
              <div>
                <p className="text-xs text-ink-500">{etiqueta}</p>
                <p className="font-medium text-ink-900">{valor}</p>
              </div>
            </div>
          ))}
          {usuario.empleado && (
            <div className="flex items-center gap-3 rounded-lg bg-mint-50 px-4 py-3">
              <Briefcase size={18} className="text-teal-600" />
              <div>
                <p className="text-xs text-ink-500">Código de empleado</p>
                <p className="font-medium text-ink-900">{usuario.empleado.codigoEmpleado ?? `#${usuario.empleado.id}`}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
