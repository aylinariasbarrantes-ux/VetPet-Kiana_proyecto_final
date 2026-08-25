import { api } from '@/lib/api'

export const rolesService = {
  listar: () => api.get('/roles').then((r) => r.data),
  obtenerPorId: (id) => api.get(`/roles/${id}`).then((r) => r.data),
}
