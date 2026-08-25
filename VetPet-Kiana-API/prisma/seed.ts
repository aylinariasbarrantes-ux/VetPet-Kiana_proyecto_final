
import { prisma } from "../src/config/prisma";
import bcrypt from "bcryptjs";

async function main() {
    console.log("Iniciando seed...");
     // Roles
    const administrador = await prisma.rol.upsert({
        where: { nombre: "Administrador" },
        update: {},
        create: {
            nombre: "Administrador",
            descripcion: "Usuario con acceso completo al sistema.",
            activo: true,
        },
    });

    await prisma.rol.upsert({
        where: { nombre: "Empleado" },
        update: {},
        create: {
            nombre: "Empleado",
            descripcion: "Usuario encargado de atender citas asignadas.",
            activo: true,
        },
    });

    await prisma.rol.upsert({
        where: { nombre: "Cliente" },
        update: {},
        create: {
            nombre: "Cliente",
            descripcion: "Usuario que puede consultar sus citas y cancelarlas cuando corresponda.",
            activo: true,
        },
    });

    // Estados de cita
    await prisma.estadoCita.upsert({
        where: { nombre: "Pendiente" },
        update: {},
        create: {
            nombre: "Pendiente",
            descripcion: "Cita registrada, pendiente de confirmación.",
            bloqueaDisponibilidad: true,
            permiteCancelacionCliente: true,
            permiteEdicion: true,
            color: "amarillo",
            orden: 1,
            activo: true,
        },
    });

    await prisma.estadoCita.upsert({
        where: { nombre: "Confirmada" },
        update: {},
        create: {
            nombre: "Confirmada",
            descripcion: "Cita confirmada por el establecimiento.",
            bloqueaDisponibilidad: true,
            permiteCancelacionCliente: false,
            permiteEdicion: true,
            color: "azul",
            orden: 2,
            activo: true,
        },
    });

    await prisma.estadoCita.upsert({
        where: { nombre: "En proceso" },
        update: {},
        create: {
            nombre: "En proceso",
            descripcion: "Cita que se encuentra siendo atendida.",
            bloqueaDisponibilidad: true,
            permiteCancelacionCliente: false,
            permiteEdicion: false,
            color: "morado",
            orden: 3,
            activo: true,
        },
    });

    await prisma.estadoCita.upsert({
        where: { nombre: "Finalizada" },
        update: {},
        create: {
            nombre: "Finalizada",
            descripcion: "Cita atendida y finalizada.",
            bloqueaDisponibilidad: false,
            permiteCancelacionCliente: false,
            permiteEdicion: false,
            color: "verde",
            orden: 4,
            activo: true,
        },
    });

    await prisma.estadoCita.upsert({
        where: { nombre: "Cancelada" },
        update: {},
        create: {
            nombre: "Cancelada",
            descripcion: "Cita cancelada. No bloquea disponibilidad.",
            bloqueaDisponibilidad: false,
            permiteCancelacionCliente: false,
            permiteEdicion: false,
            color: "rojo",
            orden: 5,
            activo: true,
        },
    });

    // Días de semana
    const dias = [
        { nombre: "Lunes", numeroOrden: 1 },
        { nombre: "Martes", numeroOrden: 2 },
        { nombre: "Miércoles", numeroOrden: 3 },
        { nombre: "Jueves", numeroOrden: 4 },
        { nombre: "Viernes", numeroOrden: 5 },
        { nombre: "Sábado", numeroOrden: 6 },
        { nombre: "Domingo", numeroOrden: 7 },
    ];

    const diasMap: Record<string, { id: number }> = {};
    for (const dia of dias) {
        const diaCreado = await prisma.diaSemana.upsert({
            where: { nombre: dia.nombre },
            update: {},
            create: dia,
        });
        diasMap[dia.nombre] = diaCreado;
    }

    // Tipos de restricción
    await prisma.tipoRestriccionHorario.upsert({
        where: { nombre: "General del establecimiento" },
        update: {},
        create: {
            nombre: "General del establecimiento",
            descripcion: "Restricción que afecta a todos los empleados del establecimiento.",
        },
    });

    await prisma.tipoRestriccionHorario.upsert({
        where: { nombre: "Específica de empleado" },
        update: {},
        create: {
            nombre: "Específica de empleado",
            descripcion: "Restricción que afecta únicamente a un empleado específico.",
        },
    });

    await prisma.tipoRestriccionHorario.upsert({
        where: { nombre: "Parcial por horas" },
        update: {},
        create: {
            nombre: "Parcial por horas",
            descripcion: "Restricción aplicada a un rango específico de horas.",
        },
    });

    await prisma.tipoRestriccionHorario.upsert({
        where: { nombre: "Día completo" },
        update: {},
        create: {
            nombre: "Día completo",
            descripcion: "Restricción que bloquea todo el día seleccionado.",
        },
    });

    // Especialidad base
    await prisma.especialidad.upsert({
        where: { nombre: "General" },
        update: {},
        create: {
            nombre: "General",
            descripcion: "Especialidad base para servicios y empleados generales.",
            activo: true,
        },
    });

    // Usuario administrador
    const passwordHash = await bcrypt.hash("Admin12345", 10);

    await prisma.usuario.upsert({
        where: { correo: "admin@citas.com" },
        update: {},
        create: {
            nombre: "Administrador",
            primerApellido: "Sistema",
            segundoApellido: null,
            correo: "admin@citas.com",
            telefono: "88888888",
            passwordHash,
            activo: true,
            rolId: administrador.id,
        },
    });

    // ============================================================
    // DATOS INICIALES REQUERIDOS — VetPet-Kiana
    // Clínica veterinaria y de bienestar animal: medicina general,
    // grooming, odontología/dermatología, adopciones y donaciones.
    // ============================================================
    console.log("Sembrando datos iniciales de VetPet-Kiana...");

    const rolEmpleado = await prisma.rol.findUniqueOrThrow({ where: { nombre: "Empleado" } });
    const rolCliente = await prisma.rol.findUniqueOrThrow({ where: { nombre: "Cliente" } });

    // --- Especialidades del catálogo de la clínica ---
    const especialidadesData = [
        {
            nombre: "Medicina veterinaria general",
            descripcion: "Valoración clínica, revisión de constantes vitales y diagnóstico preliminar.",
        },
        {
            nombre: "Grooming y estética canina",
            descripcion: "Baño especializado, corte de raza o tijera, secado, cepillado y cuidado del manto.",
        },
        {
            nombre: "Odontología y dermatología veterinaria",
            descripcion: "Profilaxis dental por ultrasonido y tratamientos dermatológicos con champú medicado.",
        },
    ];
    const especialidades: Record<string, { id: number }> = {};
    for (const esp of especialidadesData) {
        especialidades[esp.nombre] = await prisma.especialidad.upsert({
            where: { nombre: esp.nombre },
            update: {},
            create: { ...esp, activo: true },
        });
    }

    // --- Servicios principales (mínimo 3, máximo 5 por empleado) ---
    const serviciosData = [
        {
            nombre: "Consulta médica general",
            descripcion: "Valoración clínica completa, revisión de constantes vitales y diagnóstico preliminar.",
            precioBase: 25000,
            duracionMinutos: 30,
            especialidad: "Medicina veterinaria general",
        },
        {
            nombre: "Grooming completo (baño y corte)",
            descripcion: "Baño especializado según tipo de pelo, corte de raza o tijera, secado y cepillado.",
            precioBase: 28000,
            duracionMinutos: 60,
            especialidad: "Grooming y estética canina",
        },
        {
            nombre: "Limpieza dental por ultrasonido",
            descripcion: "Profilaxis dental para eliminación de sarro bajo supervisión clínica.",
            precioBase: 35000,
            duracionMinutos: 45,
            especialidad: "Odontología y dermatología veterinaria",
        },
        {
            nombre: "Baño medicado y cuidado dermatológico",
            descripcion: "Tratamiento con champú medicado para afecciones de la piel o control de alergias.",
            precioBase: 22000,
            duracionMinutos: 45,
            especialidad: "Odontología y dermatología veterinaria",
        },
        {
            nombre: "Chequeo geriátrico integral",
            descripcion: "Valoración clínica orientada a mascotas de edad avanzada, con énfasis preventivo.",
            precioBase: 27000,
            duracionMinutos: 30,
            especialidad: "Medicina veterinaria general",
        },
        {
            nombre: "Estética de manto (cepillado y deslanado)",
            descripcion: "Cepillado profundo y remoción de pelo muerto para mascotas de manto denso.",
            precioBase: 18000,
            duracionMinutos: 40,
            especialidad: "Grooming y estética canina",
        },
        {
            // Servicio activo intencionalmente SIN citas en el seed: sirve para que el
            // equipo demuestre en la defensa el caso "servicio activo sin cita asociada"
            // sin tener que crearlo en vivo (ver Lista de Verificación del estudiante).
            nombre: "Consulta de control post-operatorio",
            descripcion: "Valoración de seguimiento tras una intervención quirúrgica o procedimiento clínico.",
            precioBase: 20000,
            duracionMinutos: 20,
            especialidad: "Medicina veterinaria general",
        },
    ];
    const servicios: Record<string, { id: number; precioBase: number; duracionMinutos: number }> = {};
    for (const s of serviciosData) {
        const creado = await prisma.servicio.upsert({
            where: { nombre: s.nombre },
            update: {},
            create: {
                nombre: s.nombre,
                descripcion: s.descripcion,
                precioBase: s.precioBase,
                duracionMinutos: s.duracionMinutos,
                activo: true,
                especialidadId: especialidades[s.especialidad].id,
            },
        });
        servicios[s.nombre] = { id: creado.id, precioBase: s.precioBase, duracionMinutos: s.duracionMinutos };
    }

    // --- Servicios adicionales (mínimo 8) ---
    const adicionalesData = [
        { nombre: "Corte y limado de uñas", descripcion: "Corte y limado seguro de uñas para evitar lesiones o quiebres.", precio: 4000 },
        { nombre: "Limpieza y otoscopia auricular", descripcion: "Limpieza de oídos con revisión otoscópica preventiva.", precio: 5000 },
        { nombre: "Vacunación de refuerzo anual", descripcion: "Aplicación de refuerzo de vacuna según esquema del paciente.", precio: 12000 },
        { nombre: "Aplicación de ampolleta antipulgas/garrapatas", descripcion: "Tratamiento tópico contra pulgas y garrapatas.", precio: 8000 },
        { nombre: "Desparasitación interna express", descripcion: "Dosis de desparasitante interno de acción rápida.", precio: 6000 },
        { nombre: "Hidratación y mascarilla de manto/pelaje", descripcion: "Tratamiento hidratante para mejorar brillo y salud del pelaje.", precio: 7000 },
        { nombre: "Perfumado y accesorio (pañoleta o moño)", descripcion: "Perfumado final y colocación de accesorio decorativo.", precio: 3000 },
        { nombre: "Cepillado dental preventivo", descripcion: "Cepillado dental manual como complemento de higiene bucal.", precio: 4500 },
    ];
    const adicionales: Record<string, { id: number; precio: number }> = {};
    for (const a of adicionalesData) {
        const creado = await prisma.servicioAdicional.upsert({
            where: { nombre: a.nombre },
            update: {},
            create: { ...a, activo: true },
        });
        adicionales[a.nombre] = { id: creado.id, precio: a.precio };
    }

    // --- Usuarios empleados y clientes ---
    const passwordEmpleado = await bcrypt.hash("Empleado123", 10);
    const passwordCliente = await bcrypt.hash("Cliente123", 10);

    const usuariosEmpleadosData = [
        { nombre: "Valeria", primerApellido: "Solano", segundoApellido: "Mora", correo: "valeria.solano@vetpetkiana.cr", telefono: "8811-2233" },
        { nombre: "Andrés", primerApellido: "Jiménez", segundoApellido: "Vargas", correo: "andres.jimenez@vetpetkiana.cr", telefono: "8822-3344" },
        { nombre: "Kimberly", primerApellido: "Rojas", segundoApellido: "Chacón", correo: "kimberly.rojas@vetpetkiana.cr", telefono: "8833-4455" },
        {
            // Empleado activo intencionalmente SIN citas asignadas en el seed: sirve
            // para el caso "empleado activo sin cita asociada" de la Lista de
            // Verificación del estudiante, sin tener que crearlo en vivo.
            nombre: "Fabián",
            primerApellido: "Vargas",
            segundoApellido: "Solís",
            correo: "fabian.vargas@vetpetkiana.cr",
            telefono: "8844-5566",
        },
    ];
    const usuariosEmpleados: Record<string, { id: number }> = {};
    for (const u of usuariosEmpleadosData) {
        usuariosEmpleados[u.correo] = await prisma.usuario.upsert({
            where: { correo: u.correo },
            update: {},
            create: { ...u, passwordHash: passwordEmpleado, activo: true, rolId: rolEmpleado.id },
        });
    }

    const usuariosClientesData = [
        { nombre: "María", primerApellido: "Fernández", segundoApellido: "Solís", correo: "maria.fernandez@gmail.com", telefono: "8899-1122" },
        { nombre: "Carlos", primerApellido: "Méndez", segundoApellido: "Araya", correo: "carlos.mendez@gmail.com", telefono: "8899-3344" },
    ];
    const usuariosClientes: Record<string, { id: number }> = {};
    for (const u of usuariosClientesData) {
        usuariosClientes[u.correo] = await prisma.usuario.upsert({
            where: { correo: u.correo },
            update: {},
            create: { ...u, passwordHash: passwordCliente, activo: true, rolId: rolCliente.id },
        });
    }

    // --- Empleados (mínimo 3, cada uno con al menos 3 servicios asignados) ---
    const empleadosData = [
        {
            correo: "valeria.solano@vetpetkiana.cr",
            especialidad: "Medicina veterinaria general",
            codigoEmpleado: "VET-001",
            descripcion: "Médica veterinaria general, encargada de consultas y chequeos preventivos.",
            servicios: ["Consulta médica general", "Chequeo geriátrico integral", "Limpieza dental por ultrasonido", "Baño medicado y cuidado dermatológico"],
        },
        {
            correo: "andres.jimenez@vetpetkiana.cr",
            especialidad: "Grooming y estética canina",
            codigoEmpleado: "GRM-001",
            descripcion: "Estilista canino especializado en grooming completo y estética de manto.",
            servicios: ["Grooming completo (baño y corte)", "Estética de manto (cepillado y deslanado)", "Baño medicado y cuidado dermatológico"],
        },
        {
            correo: "kimberly.rojas@vetpetkiana.cr",
            especialidad: "Odontología y dermatología veterinaria",
            codigoEmpleado: "ODT-001",
            descripcion: "Especialista en salud dental y dermatológica de caninos y felinos.",
            servicios: ["Limpieza dental por ultrasonido", "Baño medicado y cuidado dermatológico", "Consulta médica general"],
        },
        {
            correo: "fabian.vargas@vetpetkiana.cr",
            especialidad: "Medicina veterinaria general",
            codigoEmpleado: "VET-002",
            descripcion: "Médico veterinario general de reciente incorporación al equipo de VetPet-Kiana.",
            servicios: ["Consulta médica general", "Chequeo geriátrico integral", "Consulta de control post-operatorio"],
        },
    ];
    const empleados: Record<string, { id: number }> = {};
    for (const e of empleadosData) {
        const creado = await prisma.empleado.upsert({
            where: { usuarioId: usuariosEmpleados[e.correo].id },
            update: {},
            create: {
                usuarioId: usuariosEmpleados[e.correo].id,
                especialidadId: especialidades[e.especialidad].id,
                codigoEmpleado: e.codigoEmpleado,
                descripcion: e.descripcion,
                activo: true,
                servicios: { connect: e.servicios.map((nombre) => ({ id: servicios[nombre].id })) },
            },
        });
        empleados[e.correo] = creado;
    }

    // --- Horario general de atención (lunes a sábado, con receso de almuerzo) ---
    const horariosData = [
        { dia: "Lunes", inicio: "08:00", fin: "12:00" },
        { dia: "Lunes", inicio: "13:00", fin: "17:00" },
        { dia: "Martes", inicio: "08:00", fin: "12:00" },
        { dia: "Martes", inicio: "13:00", fin: "17:00" },
        { dia: "Miércoles", inicio: "08:00", fin: "12:00" },
        { dia: "Miércoles", inicio: "13:00", fin: "17:00" },
        { dia: "Jueves", inicio: "08:00", fin: "12:00" },
        { dia: "Jueves", inicio: "13:00", fin: "17:00" },
        { dia: "Viernes", inicio: "08:00", fin: "12:00" },
        { dia: "Viernes", inicio: "13:00", fin: "17:00" },
        { dia: "Sábado", inicio: "08:00", fin: "12:00" },
    ];
    for (const h of horariosData) {
        const horaInicio = new Date(`1970-01-01T${h.inicio}:00Z`);
        const horaFin = new Date(`1970-01-01T${h.fin}:00Z`);
        await prisma.horarioAtencion.upsert({
            where: {
                diaSemanaId_horaInicio_horaFin: {
                    diaSemanaId: diasMap[h.dia].id,
                    horaInicio,
                    horaFin,
                },
            },
            update: {},
            create: { diaSemanaId: diasMap[h.dia].id, horaInicio, horaFin, activo: true },
        });
    }

    // --- Restricciones de horario (cumple los mínimos de cada tipo) ---
    const tipoGeneral = await prisma.tipoRestriccionHorario.findUniqueOrThrow({ where: { nombre: "General del establecimiento" } });
    const tipoEmpleado = await prisma.tipoRestriccionHorario.findUniqueOrThrow({ where: { nombre: "Específica de empleado" } });
    const tipoParcial = await prisma.tipoRestriccionHorario.findUniqueOrThrow({ where: { nombre: "Parcial por horas" } });
    const tipoDiaCompleto = await prisma.tipoRestriccionHorario.findUniqueOrThrow({ where: { nombre: "Día completo" } });

    const soloFecha = (f: string) => new Date(`${f}T00:00:00Z`);
    const soloHora = (h: string) => new Date(`1970-01-01T${h}:00Z`);

    const restriccionesData = [
        // General del establecimiento (mínimo 2)
        { tipoId: tipoGeneral.id, empleadoId: null, fecha: "2026-09-15", todoElDia: true, motivo: "Feriado nacional (Día de la Independencia)." },
        { tipoId: tipoGeneral.id, empleadoId: null, fecha: "2026-12-24", inicio: "12:00", fin: "17:00", motivo: "Cierre especial por Nochebuena." },
        // Específica de empleado (mínimo 3)
        { tipoId: tipoEmpleado.id, empleadoId: empleados["valeria.solano@vetpetkiana.cr"].id, fecha: "2026-09-18", inicio: "09:00", fin: "11:00", motivo: "Capacitación en manejo de anestesia." },
        { tipoId: tipoEmpleado.id, empleadoId: empleados["andres.jimenez@vetpetkiana.cr"].id, fecha: "2026-09-19", inicio: "13:00", fin: "15:00", motivo: "Cita médica personal." },
        { tipoId: tipoEmpleado.id, empleadoId: empleados["kimberly.rojas@vetpetkiana.cr"].id, fecha: "2026-09-20", inicio: "08:00", fin: "10:00", motivo: "Reunión interna de coordinación clínica." },
        // Parcial por horas (mínimo 2)
        { tipoId: tipoParcial.id, empleadoId: null, fecha: "2026-09-22", inicio: "10:00", fin: "11:00", motivo: "Mantenimiento del equipo de esterilización." },
        { tipoId: tipoParcial.id, empleadoId: empleados["valeria.solano@vetpetkiana.cr"].id, fecha: "2026-09-23", inicio: "15:00", fin: "16:00", motivo: "Llamada de seguimiento con proveedor de insumos." },
        // Día completo (mínimo 1)
        { tipoId: tipoDiaCompleto.id, empleadoId: null, fecha: "2026-10-01", todoElDia: true, motivo: "Fumigación general de las instalaciones." },
    ];
    for (const r of restriccionesData) {
        await prisma.restriccionHorario.create({
            data: {
                tipoRestriccionId: r.tipoId,
                empleadoId: r.empleadoId,
                fecha: soloFecha(r.fecha),
                horaInicio: r.todoElDia ? null : soloHora(r.inicio!),
                horaFin: r.todoElDia ? null : soloHora(r.fin!),
                todoElDia: !!r.todoElDia,
                motivo: r.motivo,
                activo: true,
            },
        });
    }

    // --- Citas de ejemplo (mínimo 4 pendientes, 4 confirmadas, 3 finalizadas, 2 canceladas) ---
    const estadoPendiente = await prisma.estadoCita.findUniqueOrThrow({ where: { nombre: "Pendiente" } });
    const estadoConfirmada = await prisma.estadoCita.findUniqueOrThrow({ where: { nombre: "Confirmada" } });
    const estadoFinalizada = await prisma.estadoCita.findUniqueOrThrow({ where: { nombre: "Finalizada" } });
    const estadoCancelada = await prisma.estadoCita.findUniqueOrThrow({ where: { nombre: "Cancelada" } });

    const maria = usuariosClientes["maria.fernandez@gmail.com"].id;
    const carlos = usuariosClientes["carlos.mendez@gmail.com"].id;
    const valeria = empleados["valeria.solano@vetpetkiana.cr"].id;
    const andres = empleados["andres.jimenez@vetpetkiana.cr"].id;
    const kimberly = empleados["kimberly.rojas@vetpetkiana.cr"].id;
    const admin = await prisma.usuario.findUniqueOrThrow({ where: { correo: "admin@citas.com" } });

    const sumaAdicionales = (nombres: string[]) => nombres.reduce((acc, n) => acc + adicionales[n].precio, 0);
    const horaFinDe = (inicio: string, minutos: number) => {
        const [h, m] = inicio.split(":").map(Number);
        const total = h * 60 + m + minutos;
        return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
    };

    type CitaSeed = {
        clienteId: number;
        empleadoId: number;
        servicioNombre: string;
        fecha: string;
        horaInicio: string;
        adicionales: string[];
        estadoId: number;
        motivoCancelacion?: string;
    };

    const citasData: CitaSeed[] = [
        // Pendientes (4)
        { clienteId: maria, empleadoId: valeria, servicioNombre: "Consulta médica general", fecha: "2026-09-07", horaInicio: "09:00", adicionales: ["Vacunación de refuerzo anual"], estadoId: estadoPendiente.id },
        { clienteId: carlos, empleadoId: andres, servicioNombre: "Grooming completo (baño y corte)", fecha: "2026-09-08", horaInicio: "10:00", adicionales: ["Corte y limado de uñas", "Perfumado y accesorio (pañoleta o moño)"], estadoId: estadoPendiente.id },
        { clienteId: maria, empleadoId: kimberly, servicioNombre: "Limpieza dental por ultrasonido", fecha: "2026-09-09", horaInicio: "14:00", adicionales: [], estadoId: estadoPendiente.id },
        { clienteId: carlos, empleadoId: valeria, servicioNombre: "Chequeo geriátrico integral", fecha: "2026-09-10", horaInicio: "08:00", adicionales: ["Desparasitación interna express"], estadoId: estadoPendiente.id },
        // Confirmadas (4)
        { clienteId: maria, empleadoId: andres, servicioNombre: "Estética de manto (cepillado y deslanado)", fecha: "2026-09-11", horaInicio: "09:00", adicionales: ["Hidratación y mascarilla de manto/pelaje"], estadoId: estadoConfirmada.id },
        { clienteId: carlos, empleadoId: kimberly, servicioNombre: "Baño medicado y cuidado dermatológico", fecha: "2026-09-11", horaInicio: "13:00", adicionales: ["Limpieza y otoscopia auricular"], estadoId: estadoConfirmada.id },
        { clienteId: maria, empleadoId: valeria, servicioNombre: "Consulta médica general", fecha: "2026-09-14", horaInicio: "10:00", adicionales: [], estadoId: estadoConfirmada.id },
        { clienteId: carlos, empleadoId: andres, servicioNombre: "Grooming completo (baño y corte)", fecha: "2026-09-16", horaInicio: "08:00", adicionales: ["Aplicación de ampolleta antipulgas/garrapatas"], estadoId: estadoConfirmada.id },
        // Finalizadas (3) — fechas pasadas respecto al seed
        { clienteId: maria, empleadoId: kimberly, servicioNombre: "Limpieza dental por ultrasonido", fecha: "2026-08-20", horaInicio: "09:00", adicionales: ["Cepillado dental preventivo"], estadoId: estadoFinalizada.id },
        { clienteId: carlos, empleadoId: valeria, servicioNombre: "Chequeo geriátrico integral", fecha: "2026-08-21", horaInicio: "11:00", adicionales: [], estadoId: estadoFinalizada.id },
        { clienteId: maria, empleadoId: andres, servicioNombre: "Estética de manto (cepillado y deslanado)", fecha: "2026-08-22", horaInicio: "14:00", adicionales: ["Perfumado y accesorio (pañoleta o moño)"], estadoId: estadoFinalizada.id },
        // Canceladas (2)
        { clienteId: maria, empleadoId: valeria, servicioNombre: "Consulta médica general", fecha: "2026-09-21", horaInicio: "15:00", adicionales: [], estadoId: estadoCancelada.id, motivoCancelacion: "El cliente reprogramará para la siguiente semana." },
        { clienteId: carlos, empleadoId: kimberly, servicioNombre: "Baño medicado y cuidado dermatológico", fecha: "2026-09-24", horaInicio: "10:00", adicionales: [], estadoId: estadoCancelada.id, motivoCancelacion: "La mascota presentó mejoría y ya no requiere el tratamiento." },
    ];

    for (const c of citasData) {
        const servicio = servicios[c.servicioNombre];
        const costoAdicionales = sumaAdicionales(c.adicionales);
        const costoTotal = servicio.precioBase + costoAdicionales;
        const horaFin = horaFinDe(c.horaInicio, servicio.duracionMinutos);
        await prisma.cita.create({
            data: {
                clienteId: c.clienteId,
                empleadoId: c.empleadoId,
                servicioId: servicio.id,
                estadoCitaId: c.estadoId,
                creadoPorUsuarioId: admin.id,
                fecha: soloFecha(c.fecha),
                horaInicio: soloHora(c.horaInicio),
                horaFin: soloHora(horaFin),
                duracionMinutos: servicio.duracionMinutos,
                precioServicio: servicio.precioBase,
                costoAdicionales,
                costoTotal,
                motivoCancelacion: c.motivoCancelacion ?? null,
                adicionales: { connect: c.adicionales.map((nombre) => ({ id: adicionales[nombre].id })) },
            },
        });
    }

    console.log("Datos iniciales de VetPet-Kiana sembrados correctamente.");
    console.log("Seeder ejecutado correctamente.");
}

main()
    .catch((e) => {
        console.error("Error en seed:", e);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });