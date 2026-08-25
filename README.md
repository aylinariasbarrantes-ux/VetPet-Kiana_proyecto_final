# VetPet-Kiana — Entrega del Mini Proyecto (Avance 30%)

Este paquete contiene los dos componentes del proyecto:

- **VetPet-Kiana-FrontEnd/** → React + Tailwind + shadcn (lo que se debe entregar
  como "Proyecto React completamente funcional"). Ver su propio `README.md` para
  instalación, cuentas de prueba y el detalle de qué módulo del enunciado cubre
  cada pantalla.
- **VetPet-Kiana-API/** → El API de citas suministrado por el curso
  (`https://github.com/npaniagua26/api-citas`), sin modificaciones en su Backend
  ni en su Base de Datos. Su `prisma/seed.ts` fue extendido (no reemplazado) con
  el catálogo de datos iniciales temáticos de VetPet-Kiana: especialidades,
  servicios, complementos, empleados, clientes, horarios, restricciones y citas
  de ejemplo, cumpliendo los mínimos que exige el enunciado y dejando listos los
  casos que pide la lista de verificación previa a la defensa (un servicio y un
  empleado sin citas asociadas, restricciones activas para forzar un rechazo, etc.).

Esta versión **no incluye el módulo de Adopciones** (se retiró a pedido); el
módulo de Donaciones se mantiene como funcionalidad adicional de la clínica.

## Orden de instalación recomendado

1. **API**
   ```bash
   cd VetPet-Kiana-API
   npm install
   # Ajusta .env si tu base de datos usa otras credenciales
   npm run init   # migra, genera el cliente Prisma, siembra los datos y levanta el server
   ```
2. **FrontEnd**
   ```bash
   cd VetPet-Kiana-FrontEnd
   npm install
   cp .env.example .env
   npm run dev
   ```

Con ambos corriendo, la aplicación queda disponible en `http://localhost:5173`
consumiendo el API en `http://localhost:3000`.
