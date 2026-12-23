import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { API_BASE_URL } from '../config'
import { buildApiHeaders, isTokenExpired } from '../utils/api'

interface AuthState {
    isLoggedIn: boolean
    user: string | null
    token: string | null
    tokenExpiration: string | null
    error: string | null
    login: (username: string, password: string) => Promise<boolean>
    logout: () => void
    clearError: () => void
}

const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            isLoggedIn: false,
            user: null,
            token: null,
            tokenExpiration: null,
            error: null,
            login: async (username, password) => {
                try {
                    const response = await fetch(`${API_BASE_URL}/login/login`, {
                        method: 'POST',
                        headers: buildApiHeaders({ hasBody: true }),
                        body: JSON.stringify({ userName: username, password }),
                    })

                    if (response.status === 401) {
                        let message = 'Usuario o contraseña incorrectos'
                        try {
                            const errData = await response.json()
                            if (errData?.message) {
                                message = errData.message
                            }
                        } catch {
                            // Usar mensaje por defecto
                        }
                        set({ error: message })
                        return false
                    }

                    if (!response.ok) throw new Error(`HTTP ${response.status}`)

                    const data = await response.json()

                    if (data?.response === true && data?.token) {
                        set({
                            isLoggedIn: true,
                            user: data.username || username,
                            token: data.token,
                            tokenExpiration: data.expiration || null,
                            error: null,
                        })
                        return true
                    }

                    set({ error: 'Usuario o contraseña incorrectos' })
                    return false
                } catch (err) {
                    set({ error: 'Error al conectar con el servidor' })
                    return false
                }
            },
            logout: () =>
                set({
                    isLoggedIn: false,
                    user: null,
                    token: null,
                    tokenExpiration: null,
                    error: null,
                }),
            clearError: () => set({ error: null }),
        }),
        {
            name: 'auth-storage',
            onRehydrateStorage: () => (state) => {
                if (state && state.isLoggedIn && (!state.token || isTokenExpired(state.tokenExpiration))) {
                    state.logout()
                }
            },
        }
    )
)

export default useAuthStore
