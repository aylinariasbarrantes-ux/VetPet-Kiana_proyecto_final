import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, Save } from 'lucide-react'
import { serviciosAdicionalesService } from '@/services/serviciosAdicionales.service'
import { getApiErrorMessage } from '@/lib/api'
import { useToast } from '@/context/ToastContext'
import { PageHeader } from '@/components/common/PageHeader'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { LoadingBlock, Spinner } from '@/components/ui/spinner'

const schema = z.object({
  nombre: z.string().trim().min(3, 'Ingresa al menos 3 caracteres.').max(120),
  descripcion: z.string().trim().min(10, 'Ingresa al menos 10 caracteres.').max(500),
  precio: z.coerce.number({ message: 'El precio es obligatorio.' }).nonnegative('El precio debe ser mayor o igual a cero.').max(99999999.99),
})

export default function AdicionalForm() {
  const { id } = useParams()
  const esEdicion = !!id
  const navigate = useNavigate()
  const toast = useToast()
  const [cargando, setCargando] = useState(esEdicion)
  const [enviando, setEnviando] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { nombre: '', descripcion: '', precio: '' },
  })

  useEffect(() => {
    if (!esEdicion) return
    serviciosAdicionalesService
      .obtenerPorId(id)
      .then((r) => reset({ nombre: r.data.nombre, descripcion: r.data.descripcion, precio: Number(r.data.precio) }))
      .catch((error) => toast.error(getApiErrorMessage(error)))
      .finally(() => setCargando(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  async function onSubmit(values) {
    setEnviando(true)
    try {
      if (esEdicion) {
        await serviciosAdicionalesService.actualizar(id, values)
        toast.success('Complemento actualizado correctamente.')
      } else {
        await serviciosAdicionalesService.crear(values)
        toast.success('Complemento creado correctamente.')
      }
      navigate('/adicionales')
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'No fue posible guardar el complemento.'))
    } finally {
      setEnviando(false)
    }
  }

  if (cargando) return <LoadingBlock />

  return (
    <div className="max-w-xl mx-auto">
      <Button variant="ghost" size="sm" onClick={() => navigate('/adicionales')} className="mb-2">
        <ArrowLeft size={15} /> Volver
      </Button>
      <PageHeader eyebrow="Complementos" title={esEdicion ? 'Editar complemento' : 'Nuevo complemento'} />
      <Card>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
            <div>
              <Label htmlFor="nombre" required>Nombre</Label>
              <Input id="nombre" aria-invalid={!!errors.nombre} {...register('nombre')} />
              {errors.nombre && <p className="text-xs text-status-cancelada mt-1">{errors.nombre.message}</p>}
            </div>
            <div>
              <Label htmlFor="descripcion" required>Descripción</Label>
              <Textarea id="descripcion" aria-invalid={!!errors.descripcion} {...register('descripcion')} />
              {errors.descripcion && <p className="text-xs text-status-cancelada mt-1">{errors.descripcion.message}</p>}
            </div>
            <div>
              <Label htmlFor="precio" required>Precio (₡)</Label>
              <Input id="precio" type="number" step="0.01" aria-invalid={!!errors.precio} {...register('precio')} />
              {errors.precio && <p className="text-xs text-status-cancelada mt-1">{errors.precio.message}</p>}
            </div>
            <Button type="submit" disabled={enviando} className="mt-2 w-fit">
              {enviando ? <Spinner size={16} className="text-white" /> : <Save size={16} />}
              {esEdicion ? 'Guardar cambios' : 'Crear complemento'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
