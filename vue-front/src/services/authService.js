import { api } from '/api.js'

const authService = {
  async login(email, password) {
    const response = await api.post('/login', { email, password })
    return response.data
  },
  async register(pseudo, email, password) {
    const response = await api.post('/signup', { pseudo, email, password })
    return response.data
  }
}

export default authService
