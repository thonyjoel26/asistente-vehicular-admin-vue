import { defineStore } from 'pinia'

export const authStore = defineStore('auth', {
  state: () => ({
    token: null,
    user: null
  }),
  actions: {
    setToken(token) {
      this.token = token
    },
    setUser(user) {
      this.user = user
    },
    logout() {
      this.token = null
      this.user = null

      localStorage.removeItem('token')
      localStorage.removeItem('usuario')
    }
  },
  persist: true  // ✅ activa la persistencia automática, por defecto, guarda en localStorage.
})
