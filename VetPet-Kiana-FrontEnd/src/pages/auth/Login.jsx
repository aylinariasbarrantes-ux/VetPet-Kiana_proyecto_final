import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { LogIn } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Alert } from '@/components/ui/alert'
import { LogoVetPet } from '@/components/common/LogoVetPet'
import { Spinner } from '@/components/ui/spinner'

const schema = z.object({
  correo: z.string().trim().min(1, 'El correo es obligatorio.').email('Ingresa un correo válido.'),
  password: z.string().min(1, 'La contraseña es obligatoria.'),
})

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [errorGeneral, setErrorGeneral] = useState('')
  const [enviando, setEnviando] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { correo: '', password: '' } })

  async function onSubmit(values) {
    setErrorGeneral('')
    setEnviando(true)
    const resultado = await login(values.correo, values.password)
    setEnviando(false)
    if (resultado.success) {
      navigate(location.state?.from || '/', { replace: true })
    } else {
      setErrorGeneral(resultado.message)
    }
  }

  return (
    <div className="flex justify-center py-8">
      <Card className="w-full max-w-md">
        <CardHeader className="items-center text-center">
          <LogoVetPet className="h-12 w-12 mb-2" />
          <CardTitle>Ingresar a VetPet-Kiana</CardTitle>
          <CardDescription>Accede con tu correo y contraseña registrados.</CardDescription>
        </CardHeader>
        <CardContent>
          {errorGeneral && (
            <Alert variant="danger" className="mb-4">
              {errorGeneral}
            </Alert>
          )}
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
            <div>
              <Label htmlFor="correo" required>Correo electrónico</Label>
              <Input id="correo" type="email" placeholder="correo@vetpetkiana.cr" aria-invalid={!!errors.correo} {...register('correo')} />
              {errors.correo && <p className="text-xs text-status-cancelada mt-1">{errors.correo.message}</p>}
            </div>
            <div>
              <Label htmlFor="password" required>Contraseña</Label>
              <Input id="password" type="password" placeholder="••••••••" aria-invalid={!!errors.password} {...register('password')} />
              {errors.password && <p className="text-xs text-status-cancelada mt-1">{errors.password.message}</p>}
            </div>
            <Button type="submit" disabled={enviando} className="mt-2">
              {enviando ? <Spinner size={16} className="text-white" /> : <LogIn size={16} />}
              Iniciar sesión
            </Button>
          </form>
          <p className="text-sm text-ink-500 text-center mt-5">
            ¿Aún no tienes una cuenta?{' '}
            <Link to="/registro" className="text-teal-700 font-medium hover:underline">
              Regístrate como cliente
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
