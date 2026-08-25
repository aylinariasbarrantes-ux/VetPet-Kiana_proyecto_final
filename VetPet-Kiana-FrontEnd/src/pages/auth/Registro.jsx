import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { UserPlus } from 'lucide-react'
import { usuariosService } from '@/services/usuarios.service'
import { getApiErrorMessage } from '@/lib/api'
import { useToast } from '@/context/ToastContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Alert } from '@/components/ui/alert'
import { LogoVetPet } from '@/components/common/LogoVetPet'
import { Spinner } from '@/components/ui/spinner'

const schema = z.object({
  nombre: z.string().trim().min(2, 'Ingresa al menos 2 caracteres.').max(100),
  primerApellido: z.string().trim().min(2, 'Ingresa al menos 2 caracteres.').max(100),
  segundoApellido: z.string().trim().max(100).optional().or(z.literal('')),
  correo: z.string().trim().min(1, 'El correo es obligatorio.').email('Ingresa un correo válido.').max(150),
  telefono: z
    .string()
    .trim()
    .regex(/^[0-9+\-()\s]*$/, 'El teléfono solo admite números y símbolos + - ( ).')
    .max(25)
    .optional()
    .or(z.literal('')),
  password: z
    .string()
    .min(8, 'La contraseña debe tener al menos 8 caracteres.')
    .max(100)
    .regex(/[A-Z]/, 'Debe incluir al menos una letra mayúscula.')
    .regex(/[a-z]/, 'Debe incluir al menos una letra minúscula.')
    .regex(/[0-9]/, 'Debe incluir al menos un número.'),
  confirmarPassword: z.string(),
}).refine((data) => data.password === data.confirmarPassword, {
  path: ['confirmarPassword'],
  message: 'Las contraseñas no coinciden.',
})

export default function Registro() {
  const navigate = useNavigate()
  const toast = useToast()
  const [errorGeneral, setErrorGeneral] = useState('')
  const [enviando, setEnviando] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) })

  async function onSubmit(values) {
    setErrorGeneral('')
    setEnviando(true)
    try {
      await usuariosService.registrarCliente({
        nombre: values.nombre,
        primerApellido: values.primerApellido,
        segundoApellido: values.segundoApellido || undefined,
        correo: values.correo,
        telefono: values.telefono || undefined,
        password: values.password,
      })
      toast.success('Cuenta creada correctamente. Ya puedes iniciar sesión.')
      navigate('/ingresar')
    } catch (error) {
      setErrorGeneral(getApiErrorMessage(error, 'No fue posible completar el registro.'))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="flex justify-center py-8">
      <Card className="w-full max-w-lg">
        <CardHeader className="items-center text-center">
          <LogoVetPet className="h-12 w-12 mb-2" />
          <CardTitle>Crear cuenta de cliente</CardTitle>
          <CardDescription>
            El registro público únicamente crea cuentas con rol Cliente. El personal administrativo y los
            veterinarios ya se encuentran registrados en el sistema.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {errorGeneral && <Alert variant="danger" className="mb-4">{errorGeneral}</Alert>}
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Label htmlFor="nombre" required>Nombre</Label>
              <Input id="nombre" aria-invalid={!!errors.nombre} {...register('nombre')} />
              {errors.nombre && <p className="text-xs text-status-cancelada mt-1">{errors.nombre.message}</p>}
            </div>
            <div>
              <Label htmlFor="primerApellido" required>Primer apellido</Label>
              <Input id="primerApellido" aria-invalid={!!errors.primerApellido} {...register('primerApellido')} />
              {errors.primerApellido && <p className="text-xs text-status-cancelada mt-1">{errors.primerApellido.message}</p>}
            </div>
            <div>
              <Label htmlFor="segundoApellido">Segundo apellido</Label>
              <Input id="segundoApellido" {...register('segundoApellido')} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="correo" required>Correo electrónico</Label>
              <Input id="correo" type="email" aria-invalid={!!errors.correo} {...register('correo')} />
              {errors.correo && <p className="text-xs text-status-cancelada mt-1">{errors.correo.message}</p>}
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="telefono">Teléfono</Label>
              <Input id="telefono" placeholder="8888-8888" aria-invalid={!!errors.telefono} {...register('telefono')} />
              {errors.telefono && <p className="text-xs text-status-cancelada mt-1">{errors.telefono.message}</p>}
            </div>
            <div>
              <Label htmlFor="password" required>Contraseña</Label>
              <Input id="password" type="password" aria-invalid={!!errors.password} {...register('password')} />
              {errors.password && <p className="text-xs text-status-cancelada mt-1">{errors.password.message}</p>}
            </div>
            <div>
              <Label htmlFor="confirmarPassword" required>Confirmar contraseña</Label>
              <Input id="confirmarPassword" type="password" aria-invalid={!!errors.confirmarPassword} {...register('confirmarPassword')} />
              {errors.confirmarPassword && <p className="text-xs text-status-cancelada mt-1">{errors.confirmarPassword.message}</p>}
            </div>
            <Button type="submit" disabled={enviando} className="sm:col-span-2 mt-2">
              {enviando ? <Spinner size={16} className="text-white" /> : <UserPlus size={16} />}
              Crear mi cuenta
            </Button>
          </form>
          <p className="text-sm text-ink-500 text-center mt-5">
            ¿Ya tienes cuenta?{' '}
            <Link to="/ingresar" className="text-teal-700 font-medium hover:underline">
              Inicia sesión
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
