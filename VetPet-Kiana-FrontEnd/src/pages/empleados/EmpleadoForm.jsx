import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, Save } from 'lucide-react'
import { empleadosService } from '@/services/empleados.service'
import { especialidadesService } from '@/services/especialidades.service'
import { serviciosService } from '@/services/servicios.service'
import { usuariosService } from '@/services/usuarios.service'
import { getApiErrorMessage } from '@/lib/api'
import { useToast } from '@/context/ToastContext'
import { PageHeader } from '@/components/common/PageHeader'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { LoadingBlock, Spinner } from '@/components/ui/spinner'
import { Alert } from '@/components/ui/alert'
import { nombreCompleto } from '@/lib/utils'

const schema = z.object({
  usuarioId: z.coerce.number({ message: 'Selecciona el usuario del empleado.' }).positive('Selecciona el usuario del empleado.'),
  especialidadId: z.coerce.number({ message: 'Selecciona una especialidad.' }).positive('Selecciona una especialidad.'),
  codigoEmpleado: z
    .string()
    .trim()
    .min(3, 'Ingresa al menos 3 caracteres.')
    .max(30)
    .regex(/^[A-Za-z0-9_-]+$/, 'Solo letras, números, guiones y guion bajo.'),
  descripcion: z.string().trim().min(3).max(500).nullable().optional().or(z.literal('')),
  servicioIds: z.array(z.number()).min(1, 'Selecciona al menos un servicio que pueda realizar.'),
})

export default function EmpleadoForm() {
  const { id } = useParams()
  const esEdicion = !!id
  const navigate = useNavigate()
  const toast = useToast()

  const [especialidades, setEspecialidades] = useState([])
  const [servicios, setServicios] = useState([])
  const [usuariosDisponibles, setUsuariosDisponibles] = useState([])
  const [cargando, setCargando] = useState(true)
  const [enviando, setEnviando] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      usuarioId: '',
      especialidadId: '',
      codigoEmpleado: '',
      descripcion: '',
      servicioIds: [],
    },
  })

  useEffect(() => {
    async function cargarCatalogos() {
      try {
        const [respEspecialidades, respServicios, respUsuarios] = await Promise.all([
          especialidadesService.listar(),
          serviciosService.listarActivos(),
          usuariosService.listar('Empleado'),
        ])
        setEspecialidades(respEspecialidades.data || [])
        setServicios(respServicios.data || [])

        let candidatos = (respUsuarios.data || []).filter((u) => u.activo)
        if (esEdicion) {
          const empleadoActual = await empleadosService.obtenerPorId(id)
          const usuarioActual = empleadoActual.data.usuario
          candidatos = candidatos.filter((u) => !u.empleado || u.id === usuarioActual.id)
          if (!candidatos.some((u) => u.id === usuarioActual.id)) candidatos.push(usuarioActual)
          reset({
            usuarioId: empleadoActual.data.usuarioId,
            especialidadId: empleadoActual.data.especialidadId,
            codigoEmpleado: empleadoActual.data.codigoEmpleado,
            descripcion: empleadoActual.data.descripcion ?? '',
            servicioIds: (empleadoActual.data.servicios || []).map((s) => s.id),
          })
        } else {
          candidatos = candidatos.filter((u) => !u.empleado)
        }
        setUsuariosDisponibles(candidatos)
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'No fue posible cargar la información del formulario.'))
      } finally {
        setCargando(false)
      }
    }
    cargarCatalogos()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  async function onSubmit(values) {
    setEnviando(true)
    const payload = {
      usuarioId: values.usuarioId,
      especialidadId: values.especialidadId,
      codigoEmpleado: values.codigoEmpleado,
      descripcion: values.descripcion ? values.descripcion : null,
      servicioIds: values.servicioIds,
    }
    try {
      if (esEdicion) {
        await empleadosService.actualizar(id, payload)
        toast.success('Empleado actualizado correctamente.')
      } else {
        await empleadosService.crear(payload)
        toast.success('Empleado creado correctamente.')
      }
      navigate('/empleados')
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'No fue posible guardar el empleado.'))
    } finally {
      setEnviando(false)
    }
  }

  if (cargando) return <LoadingBlock label="Cargando información del empleado…" />

  const servicioIdsSeleccionados = watch('servicioIds')

  return (
    <div className="max-w-3xl mx-auto">
      <Button variant="ghost" size="sm" onClick={() => navigate('/empleados')} className="mb-2">
        <ArrowLeft size={15} /> Volver
      </Button>
      <PageHeader
        eyebrow="Empleados"
        title={esEdicion ? 'Editar empleado' : 'Nuevo empleado'}
        description="El horario laboral corresponde al horario general de la clínica; solo varía mediante restricciones específicas."
      />

      {usuariosDisponibles.length === 0 && !esEdicion && (
        <Alert variant="warning" className="mb-5">
          No hay usuarios con rol Empleado disponibles para asignar. Los administradores y empleados se crean como
          datos iniciales del sistema, no desde el FrontEnd.
        </Alert>
      )}

      <Card>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label required>Usuario del empleado</Label>
                <Controller
                  name="usuarioId"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value ? String(field.value) : ''} onValueChange={(v) => field.onChange(Number(v))}>
                      <SelectTrigger aria-invalid={!!errors.usuarioId}>
                        <SelectValue placeholder="Selecciona un usuario" />
                      </SelectTrigger>
                      <SelectContent>
                        {usuariosDisponibles.map((u) => (
                          <SelectItem key={u.id} value={String(u.id)}>
                            {nombreCompleto(u)} · {u.correo}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.usuarioId && <p className="text-xs text-status-cancelada mt-1">{errors.usuarioId.message}</p>}
              </div>

              <div>
                <Label htmlFor="codigoEmpleado" required>Código de empleado</Label>
                <Input id="codigoEmpleado" placeholder="VET-001" aria-invalid={!!errors.codigoEmpleado} {...register('codigoEmpleado')} />
                {errors.codigoEmpleado && <p className="text-xs text-status-cancelada mt-1">{errors.codigoEmpleado.message}</p>}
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

            <div>
              <Label htmlFor="descripcion">Descripción</Label>
              <Textarea id="descripcion" placeholder="Experiencia, certificaciones, notas internas…" {...register('descripcion')} />
            </div>

            <div>
              <Label required>Servicios que puede realizar</Label>
              <p className="text-xs text-ink-500 mb-2">
                El empleado únicamente podrá atender los servicios seleccionados aquí.
              </p>
              <Controller
                name="servicioIds"
                control={control}
                render={({ field }) => (
                  <div className="grid sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto scrollbar-thin border border-mint-200 rounded-lg p-3">
                    {servicios.map((servicio) => {
                      const checked = field.value.includes(servicio.id)
                      return (
                        <label
                          key={servicio.id}
                          className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-mint-50 cursor-pointer text-sm"
                        >
                          <Checkbox
                            checked={checked}
                            onCheckedChange={(v) => {
                              const next = v
                                ? [...field.value, servicio.id]
                                : field.value.filter((id2) => id2 !== servicio.id)
                              field.onChange(next)
                            }}
                          />
                          <span>
                            {servicio.nombre} <span className="text-ink-300">· {servicio.especialidad?.nombre}</span>
                          </span>
                        </label>
                      )
                    })}
                  </div>
                )}
              />
              <p className="text-xs text-ink-500 mt-1">{servicioIdsSeleccionados?.length ?? 0} servicio(s) seleccionado(s).</p>
              {errors.servicioIds && <p className="text-xs text-status-cancelada mt-1">{errors.servicioIds.message}</p>}
            </div>

            <Button type="submit" disabled={enviando} className="mt-2 w-fit">
              {enviando ? <Spinner size={16} className="text-white" /> : <Save size={16} />}
              {esEdicion ? 'Guardar cambios' : 'Crear empleado'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
