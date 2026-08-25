import { api } from '@/lib/api'

export const citasService = {
  listar: () => api.get('/citas').then((r) => r.data),
  listarPorCliente: (clienteId) => api.get(`/citas/cliente/${clienteId}`).then((r) => r.data),
  listarPorEmpleado: (empleadoId) => api.get(`/citas/empleado/${empleadoId}`).then((r) => r.data),
  agendaEmpleado: (empleadoId, fecha) =>
    api.get(`/citas/agenda-empleado/${empleadoId}`, { params: { fecha } }).then((r) => r.data),
  agendaDiaria: (fecha) => api.get('/citas/agenda-diaria', { params: { fecha } }).then((r) => r.data),
  disponibilidad: (payload) => api.post('/citas/disponibilidad', payload).then((r) => r.data),
  crear: (payload) => api.post('/citas', payload).then((r) => r.data),
  actualizar: (id, payload) => api.put(`/citas/${id}`, payload).then((r) => r.data),
  cancelar: (id, motivoCancelacion) => api.patch(`/citas/${id}/cancelar`, { motivoCancelacion }).then((r) => r.data),
  cambiarEstado: (id, estadoCitaId) => api.patch(`/citas/${id}/estado`, { estadoCitaId }).then((r) => r.data),
  obtenerPorId: (id) => api.get(`/citas/${id}`).then((r) => r.data),
}
