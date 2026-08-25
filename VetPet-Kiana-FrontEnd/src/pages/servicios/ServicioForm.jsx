import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, Save } from 'lucide-react'
import { serviciosService } from '@/services/servicios.service'
import { especialidadesService } from '@/services/especialidades.service'
import { getApiErrorMessage } from '@/lib/api'
import { useToast } from '@/context/ToastContext'
import { PageHeader } from '@/components/common/PageHeader'
import { ImageUploadField } from '@/components/common/ImageUploadField'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { LoadingBlock, Spinner } from '@/components/ui/spinner'

const schema = z.object({
  nombre: z.string().trim().min(3, 'Ingresa al menos 3 caracteres.').max(120),
  descripcion: z.string().trim().min(10, 'Ingresa al menos 10 caracteres.').max(500),
  precioBase: z.coerce.number({ message: 'El precio es obligatorio.' }).positive('El precio debe ser mayor a cero.').max(99999999.99),
  duracionMinutos: z.coerce
    .number({ message: 'La duración es obligatoria.' })
    .int('Debe ser un número entero.')
    .min(15, 'La duración mínima es de 15 minutos.')
    .max(480, 'La duración no puede superar 8 horas.'),
  especialidadId: z.coerce.number({ message: 'Selecciona una especialidad.' }).positive('Selecciona una especialidad.'),
  imagen: z.string().nullable().optional(),
})

export default function ServicioForm() {
  const { id } = useParams()
  const esEdicion = !!id
  const navigate = useNavigate()
  const toast = useToast()
  const [especialidades, setEspecialidades] = useState([])
  const [cargando, setCargando] = useState(esEdicion)
  const [enviando, setEnviando] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { nombre: '', descripcion: '', precioBase: '', duracionMinutos: '', especialidadId: '', imagen: null },
  })

  useEffect(() => {
    especialidadesService.listar().then((r) => setEspecialidades(r.data || []))
  }, [])

  useEffect(() => {
    if (!esEdicion) return
    serviciosService
      .obtenerPorId(id)
      .then((r) => {
        const s = r.data
        reset({
          nombre: s.nombre,
          descripcion: s.descripcion,
          precioBase: Number(s.precioBase),
          duracionMinutos: s.duracionMinutos,
          especialidadId: s.especialidadId,
          imagen: s.imagen ?? null,
        })
      })
      .catch((error) => toast.error(getApiErrorMessage(error, 'No fue posible cargar el servicio.')))
      .finally(() => setCargando(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  async function onSubmit(values) {
    setEnviando(true)
    const payload = {
      nombre: values.nombre,
      descripcion: values.descripcion,
      precioBase: values.precioBase,
      duracionMinutos: values.duracionMinutos,
      especialidadId: values.especialidadId,
      imagen: values.imagen || null,
    }
    try {
      if (esEdicion) {
        await serviciosService.actualizar(id, payload)
        toast.success('Servicio actualizado correctamente.')
      } else {
        await serviciosService.crear(payload)
        toast.success('Servicio creado correctamente.')
      }
      navigate('/servicios')
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'No fue posible guardar el servicio.'))
    } finally {
      setEnviando(false)
    }
  }

  if (cargando) return <LoadingBlock label="Cargando información del servicio…" />

  return (
    <div className="max-w-2xl mx-auto">
      <Button variant="ghost" size="sm" onClick={() => navigate('/servicios')} className="mb-2">
        <ArrowLeft size={15} /> Volver
      </Button>
      <PageHeader
        eyebrow="Servicios"
        title={esEdicion ? 'Editar servicio' : 'Nuevo servicio'}
        description="Completa toda la información requerida por el sistema para este servicio."
      />
      <Card>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
            <Controller
              name="imagen"
              control={control}
              render={({ field }) => <ImageUploadField value={field.value} onChange={field.onChange} />}
            />

            <div>
              <Label htmlFor="nombre" required>Nombre del servicio</Label>
              <Input id="nombre" aria-invalid={!!errors.nombre} {...register('nombre')} />
              {errors.nombre && <p className="text-xs text-status-cancelada mt-1">{errors.nombre.message}</p>}
            </div>

            <div>
              <Label htmlFor="descripcion" required>Descripción</Label>
              <Textarea id="descripcion" aria-invalid={!!errors.descripcion} {...register('descripcion')} />
              {errors.descripcion && <p className="text-xs text-status-cancelada mt-1">{errors.descripcion.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="precioBase" required>Precio base (₡)</Label>
                <Input id="precioBase" type="number" step="0.01" aria-invalid={!!errors.precioBase} {...register('precioBase')} />
                {errors.precioBase && <p className="text-xs text-status-cancelada mt-1">{errors.precioBase.message}</p>}
              </div>
              <div>
                <Label htmlFor="duracionMinutos" required>Duración (minutos)</Label>
                <Input id="duracionMinutos" type="number" aria-invalid={!!errors.duracionMinutos} {...register('duracionMinutos')} />
                {errors.duracionMinutos && <p className="text-xs text-status-cancelada mt-1">{errors.duracionMinutos.message}</p>}
              </div>
            </div>

            <div>
              <Label required>Especialidad</Label>
              <Controller
                name="especialidadId"
                control={control}
                render={({ field }) => (
                  <Select value={field.value ? String(field.value) : ''} onValueChange={(v) => field.onChange(Number(v))}>
                    <SelectTrigger aria-invalid={!!errors.especialidadId}>
                      <SelectValue placeholder="Selecciona una especialidad" />
                    </SelectTrigger>
                    <SelectContent>
                      {especialidades.map((esp) => (
                        <SelectItem key={esp.id} value={String(esp.id)}>{esp.nombre}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.especialidadId && <p className="text-xs text-status-cancelada mt-1">{errors.especialidadId.message}</p>}
            </div>

            <Button type="submit" disabled={enviando} className="mt-2 w-fit">
              {enviando ? <Spinner size={16} className="text-white" /> : <Save size={16} />}
              {esEdicion ? 'Guardar cambios' : 'Crear servicio'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
