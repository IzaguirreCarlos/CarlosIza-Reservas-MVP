import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { authApi } from '../services/api'
import toast from 'react-hot-toast'

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (credentials) => {
        set({ isLoading: true })
        try {
          const { data } = await authApi.login(credentials)
          localStorage.setItem('access_token', data.access)
          localStorage.setItem('refresh_token', data.refresh)
          set({ user: data.user, isAuthenticated: true, isLoading: false })
          toast.success(`Bienvenido, ${data.user.first_name}!`)
          return true
        } catch {
          set({ isLoading: false })
          return false
        }
      },

      register: async (userData) => {
        set({ isLoading: true })
        try {
          const { data } = await authApi.register(userData)
          localStorage.setItem('access_token', data.tokens.access)
          localStorage.setItem('refresh_token', data.tokens.refresh)
          set({ user: data.user, isAuthenticated: true, isLoading: false })
          toast.success('¡Cuenta creada correctamente!')
          return true
        } catch {
          set({ isLoading: false })
          return false
        }
      },

      logout: async () => {
        const refresh = localStorage.getItem('refresh_token')
        try { await authApi.logout(refresh) } catch {}
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        set({ user: null, isAuthenticated: false })
        toast.success('Sesión cerrada.')
      },

      refreshProfile: async () => {
        try {
          const { data } = await authApi.profile()
          set({ user: data })
        } catch {}
      },

      googleLogin: async (googleToken) => {
        set({ isLoading: true })
        try {
          const { data } = await authApi.googleLogin(googleToken)
          localStorage.setItem('access_token', data.access)
          localStorage.setItem('refresh_token', data.refresh)
          set({ user: data.user, isAuthenticated: true, isLoading: false })
          toast.success(`Bienvenido, ${data.user.first_name}!`)
          return true
        } catch {
          set({ isLoading: false })
          return false
        }
      },

      updateUser: (userData) => set({ user: { ...get().user, ...userData } }),
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    },
  ),
)

export default useAuthStore
