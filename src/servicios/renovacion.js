// J4-04: una renovación por pestaña y, cuando existe Web Locks, entre pestañas.
import axios from 'axios'
import { leerSesion, guardarSesion } from './sesion'

let pendiente = null
const URL_REFRESH = 'http://localhost:8080/api/v1/auth/refresh'

export function renovarSesion(refreshEsperado) {
    if (pendiente) return pendiente

    async function renovar() {
        const ejecutar = async () => {
            const actual = leerSesion()
            if (!actual?.refreshToken) throw new Error('La sesión fue cerrada')
            // Otra pestaña ya rotó el token. No reutilizar uno revocado.
            if (actual.refreshToken !== refreshEsperado) return actual

            const { data } = await axios.post(URL_REFRESH, { refreshToken: actual.refreshToken })
            if (!data?.accessToken || !data?.refreshToken || data.refreshToken === actual.refreshToken) {
                throw new Error('La API no entregó un refresh token nuevo')
            }
            if (leerSesion()?.refreshToken !== actual.refreshToken) {
                throw new Error('La sesión cambió durante la renovación')
            }
            const nueva = { accessToken: data.accessToken, refreshToken: data.refreshToken, usuario: data.usuario || actual.usuario }
            guardarSesion(nueva)
            return nueva
        }
        // API estándar de bloqueo del navegador (si está disponible).
        if (typeof navigator !== 'undefined' && navigator.locks?.request) {
            return navigator.locks.request('pasteleria-refresh-jwt', ejecutar)
        }
        return ejecutar()
    }
    const promesa = renovar()
    pendiente = promesa
    void promesa.finally(() => { if (pendiente === promesa) pendiente = null }).catch(() => {})
    return promesa
}
