import { api } from '@/lib/api'

export const restriccionesService = {
  listar: () => api.get('/restricciones-horario').then((r) => r.data),
  obtenerPorId: (id) => api.get(`/restricciones-horario/${id}`).then((r) => r.data),
}
