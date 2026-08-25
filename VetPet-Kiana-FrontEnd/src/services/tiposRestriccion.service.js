import { api } from '@/lib/api'

export const tiposRestriccionService = {
  listar: () => api.get('/tipos-restriccion-horario').then((r) => r.data),
  obtenerPorId: (id) => api.get(`/tipos-restriccion-horario/${id}`).then((r) => r.data),
}
