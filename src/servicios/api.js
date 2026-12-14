import axios from 'axios'

import { leerSesion, borrarSesion } from './sesion'
import { renovarSesion } from './renovacion'

const api = axios.create({
    baseURL: 'http://localhost:8080/api/v1',
    headers: {
        'Content-Type': 'application/json'
    }
})


api.interceptors.request.use((config) => {
    const sesion = leerSesion()

    if (sesion?.accessToken && !config._reintentado) {
        config.headers.set('Authorization', `Bearer ${sesion.accessToken}`)
    }

    return config
})

api.interceptors.response.use(
    (respuesta) => respuesta,
    async (error) => {
        const peticionOriginal = error.config
        const ruta = peticionOriginal?.url || ''

        const esLoginORefresh = /\/auth\/(login|refresh|logout)(?:[/?#]|$)/.test(ruta)

        if (
            error.response?.status !== 401 ||
            !peticionOriginal ||
            peticionOriginal._reintentado ||
            esLoginORefresh
        ) {
            return Promise.reject(error)
        }

        peticionOriginal._reintentado = true

        const sesion = leerSesion()

        if (!sesion?.refreshToken) {
            borrarSesion()
            window.dispatchEvent(new Event('sesion-expirada'))
            return Promise.reject(error)
        }

        try {
            const nuevaSesion = await renovarSesion(sesion.refreshToken)
            const nuevoToken = nuevaSesion.accessToken

            peticionOriginal.headers.set(
                'Authorization',
                `Bearer ${nuevoToken}`
            )

            return api(peticionOriginal)
        } catch (errorRenovacion) {
            if (leerSesion()?.refreshToken === sesion.refreshToken) {
                borrarSesion()
                window.dispatchEvent(new Event('sesion-expirada'))
            }

            return Promise.reject(errorRenovacion)
        }
    }
)

export default api
