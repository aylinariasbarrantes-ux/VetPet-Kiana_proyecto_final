import { api } from '@/lib/api'

export const usuariosService = {
  login: (payload) => api.post('/usuarios/login', payload).then((r) => r.data),
  registrarCliente: (payload) => api.post('/usuarios/registro', payload).then((r) => r.data),
  perfil: () => api.get('/usuarios/perfil').then((r) => r.data),
  listar: (rol) => api.get('/usuarios', { params: rol ? { rol } : {} }).then((r) => r.data),
  obtenerPorId: (id) => api.get(`/usuarios/${id}`).then((r) => r.data),
  actualizar: (id, payload) => api.put(`/usuarios/${id}`, payload).then((r) => r.data),
}
