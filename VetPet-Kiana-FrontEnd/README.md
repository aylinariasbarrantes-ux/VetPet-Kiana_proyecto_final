# VetPet-Kiana — FrontEnd (React + Tailwind + shadcn)

Plataforma web de agendamiento y administración integral de servicios médicos,
de grooming/estética y de donaciones para el bienestar de las mascotas de la
clínica **VetPet-Kiana**.

Este proyecto es **exclusivamente el FrontEnd**, construido en React, Tailwind CSS
y componentes estilo shadcn/ui, y consume el API ya desarrollado
(`https://github.com/npaniagua26/api-citas`) sin modificar su Backend ni su Base de Datos,
tal como lo exige el enunciado del proyecto.

## Requisitos

- Node.js 18+
- El API de citas corriendo localmente (ver carpeta `VetPet-Kiana-API/` incluida en
  esta entrega, ya sembrada con el catálogo temático de VetPet-Kiana en `prisma/seed.ts`)

## Instalación

```bash
npm install
cp .env.example .env
# Edita VITE_API_URL si tu API corre en otro puerto/host
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

## Cuentas de prueba (creadas por el seed del API)

| Rol                              | Correo                          | Contraseña   |
|-----------------------------------|----------------------------------|--------------|
| Administrador                     | admin@citas.com                 | Admin12345   |
| Empleado (medicina general)       | valeria.solano@vetpetkiana.cr   | Empleado123  |
| Empleado (grooming)                | andres.jimenez@vetpetkiana.cr  | Empleado123  |
| Empleado (odontología/dermatología)| kimberly.rojas@vetpetkiana.cr  | Empleado123  |
| Empleado (sin citas asignadas)     | fabian.vargas@vetpetkiana.cr   | Empleado123  |
| Cliente                            | maria.fernandez@gmail.com      | Cliente123   |
| Cliente                            | carlos.mendez@gmail.com        | Cliente123   |

## Módulos implementados (según el enunciado)

- **Gestión de Usuarios**: inicio/cierre de sesión, registro público de clientes,
  consulta de perfil autenticado. Administradores y empleados se crean como datos
  iniciales del sistema, no desde el FrontEnd.
- **Consulta de Roles / Especialidades / Estados de Cita**: catálogos de solo lectura
  consumidos directamente del API, usados internamente para autenticación,
  autorización y presentación de estados.
- **Gestión de Servicios**: listado, detalle, creación y edición con carga e imagen
  representativa (con vista previa), activar/desactivar.
- **Gestión de Servicios Adicionales (complementos)**: listado, detalle, creación,
  edición, activar/desactivar; se usan como opcionales dentro de una cita.
- **Gestión de Empleados**: listado, detalle, creación y edición con asignación de
  servicios mediante casillas de verificación, consulta de agenda y de restricciones,
  activar/desactivar.
- **Gestión de Horarios de Atención** (solo lectura) y **Restricciones de Horario**
  (listado y detalle, sin mantenimiento en el FrontEnd, tal como pide el enunciado).
- **Gestión de Citas** (proceso principal): selección de cliente, servicio principal
  y complementos; cálculo automático de costo total, duración y hora de finalización;
  selección de empleado con agenda y disponibilidad en tiempo real; verificación de
  disponibilidad contra el endpoint `/citas/disponibilidad` antes de registrar o editar;
  cambio de estado; cancelación con motivo.
- **Agenda diaria del establecimiento**: matriz Hora × Empleado para el Administrador,
  con indicadores de disponible / cita / restricción.
- **Donaciones**: módulo adicional propio de VetPet-Kiana (ver más abajo).
- Rutas protegidas por rol, navegación adaptada según el rol autenticado, página 404,
  paleta de diseño *Fresh Teal & Soft Mint*, un único idioma (español) en toda la interfaz.

## Estructura relevante

```
src/
  components/ui/         Librería de componentes reutilizables estilo shadcn
  components/layout/     Navbar, Footer, rutas protegidas por rol
  components/common/     PageHeader, AgendaEmpleadoPanel, GoogleMapEmbed, ImageUploadField…
  context/                AuthContext (JWT + rol) y ToastContext
  services/               Un archivo por entidad del API (axios)
  pages/                  Una carpeta por módulo funcional del enunciado
```

## Módulo adicional (no forma parte del API de citas)

**Donaciones** es una funcionalidad propia de VetPet-Kiana que el enunciado no
contempla en el API suministrado. Como el proyecto prohíbe modificar el Backend,
este módulo usa `localStorage` del navegador (ver `src/lib/localStore.js` y
`src/services/donaciones.service.js`), documentado explícitamente para la defensa
del proyecto. Todo lo demás (Usuarios, Servicios, Adicionales, Empleados, Horarios,
Restricciones y Citas) consume el API real.

## Notas técnicas

- Paleta de diseño: *Fresh Teal & Soft Mint* (ver tokens en `src/index.css`).
- El Home muestra la ubicación de la clínica con un mapa de Google Maps embebido
  (modo de incrustación público, sin necesidad de API key) junto con la dirección.
- El flujo de creación/edición de citas calcula automáticamente costo, duración y
  hora de finalización, y verifica disponibilidad en tiempo real contra el endpoint
  `/citas/disponibilidad` antes de permitir el registro.

## Datos listos para la defensa

El seed del API deja preparados, sin necesidad de crearlos en vivo, los casos que
suele pedir la lista de verificación previa a la defensa:

- **Servicio activo sin ninguna cita asociada**: "Consulta de control post-operatorio".
- **Empleado activo sin cita asociada**: Fabián Vargas Solís (`fabian.vargas@vetpetkiana.cr`).
- **Restricción de horario activa para forzar el rechazo de una cita**: la de
  Valeria Solano el 18/09/2026 (09:00–11:00) o la de Andrés Jiménez el 19/09/2026.
- Citas en todos los estados (Pendiente, Confirmada, Finalizada, Cancelada),
  distribuidas entre empleados y visibles desde la Agenda diaria.
