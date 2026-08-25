import { Routes, Route } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { RutaProtegida } from '@/components/layout/RutaProtegida'

import Home from '@/pages/Home'
import NotFound from '@/pages/NotFound'
import NoAutorizado from '@/pages/NoAutorizado'

import Login from '@/pages/auth/Login'
import Registro from '@/pages/auth/Registro'
import Perfil from '@/pages/perfil/Perfil'

import ServiciosList from '@/pages/servicios/ServiciosList'
import ServicioDetalle from '@/pages/servicios/ServicioDetalle'
import ServicioForm from '@/pages/servicios/ServicioForm'

import AdicionalesList from '@/pages/adicionales/AdicionalesList'
import AdicionalForm from '@/pages/adicionales/AdicionalForm'

import EmpleadosList from '@/pages/empleados/EmpleadosList'
import EmpleadoForm from '@/pages/empleados/EmpleadoForm'
import EmpleadoDetalle from '@/pages/empleados/EmpleadoDetalle'

import HorariosList from '@/pages/horarios/HorariosList'
import RestriccionesList from '@/pages/restricciones/RestriccionesList'
import RestriccionDetalle from '@/pages/restricciones/RestriccionDetalle'

import CitasList from '@/pages/citas/CitasList'
import CitaDetalle from '@/pages/citas/CitaDetalle'
import CitaForm from '@/pages/citas/CitaForm'
import AgendaDiaria from '@/pages/citas/AgendaDiaria'

const ROLES_STAFF = ['Administrador', 'Empleado']

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        {/* Público */}
        <Route path="/" element={<Home />} />
        <Route path="/ingresar" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/no-autorizado" element={<NoAutorizado />} />

        <Route path="/servicios" element={<ServiciosList />} />
        <Route path="/servicios/:id" element={<ServicioDetalle />} />
        <Route
          path="/servicios/nuevo"
          element={
            <RutaProtegida roles={['Administrador']}>
              <ServicioForm />
            </RutaProtegida>
          }
        />
        <Route
          path="/servicios/:id/editar"
          element={
            <RutaProtegida roles={['Administrador']}>
              <ServicioForm />
            </RutaProtegida>
          }
        />

        <Route path="/adicionales" element={<AdicionalesList />} />
        <Route
          path="/adicionales/nuevo"
          element={
            <RutaProtegida roles={['Administrador']}>
              <AdicionalForm />
            </RutaProtegida>
          }
        />
        <Route
          path="/adicionales/:id/editar"
          element={
            <RutaProtegida roles={['Administrador']}>
              <AdicionalForm />
            </RutaProtegida>
          }
        />

        <Route
          path="/horarios"
          element={
            <RutaProtegida roles={['Administrador', 'Empleado', 'Cliente']}>
              <HorariosList />
            </RutaProtegida>
          }
        />

        <Route
          path="/restricciones"
          element={
            <RutaProtegida roles={ROLES_STAFF}>
              <RestriccionesList />
            </RutaProtegida>
          }
        />
        <Route
          path="/restricciones/:id"
          element={
            <RutaProtegida roles={ROLES_STAFF}>
              <RestriccionDetalle />
            </RutaProtegida>
          }
        />

        <Route
          path="/empleados"
          element={
            <RutaProtegida roles={['Administrador']}>
              <EmpleadosList />
            </RutaProtegida>
          }
        />
        <Route
          path="/empleados/nuevo"
          element={
            <RutaProtegida roles={['Administrador']}>
              <EmpleadoForm />
            </RutaProtegida>
          }
        />
        <Route
          path="/empleados/:id"
          element={
            <RutaProtegida roles={['Administrador']}>
              <EmpleadoDetalle />
            </RutaProtegida>
          }
        />
        <Route
          path="/empleados/:id/editar"
          element={
            <RutaProtegida roles={['Administrador']}>
              <EmpleadoForm />
            </RutaProtegida>
          }
        />

        <Route
          path="/citas"
          element={
            <RutaProtegida roles={ROLES_STAFF}>
              <CitasList />
            </RutaProtegida>
          }
        />
        <Route
          path="/mis-citas"
          element={
            <RutaProtegida roles={['Cliente']}>
              <CitasList />
            </RutaProtegida>
          }
        />
        <Route
          path="/citas/nueva"
          element={
            <RutaProtegida roles={ROLES_STAFF}>
              <CitaForm />
            </RutaProtegida>
          }
        />
        <Route
          path="/citas/:id"
          element={
            <RutaProtegida roles={['Administrador', 'Empleado', 'Cliente']}>
              <CitaDetalle />
            </RutaProtegida>
          }
        />
        <Route
          path="/citas/:id/editar"
          element={
            <RutaProtegida roles={ROLES_STAFF}>
              <CitaForm />
            </RutaProtegida>
          }
        />
        <Route
          path="/agenda-diaria"
          element={
            <RutaProtegida roles={['Administrador']}>
              <AgendaDiaria />
            </RutaProtegida>
          }
        />

        <Route
          path="/perfil"
          element={
            <RutaProtegida roles={['Administrador', 'Empleado', 'Cliente']}>
              <Perfil />
            </RutaProtegida>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
