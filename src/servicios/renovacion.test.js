/** @vitest-environment jsdom */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import axios from 'axios'
import { guardarSesion, leerSesion } from './sesion'
import { renovarSesion } from './renovacion'

describe('J4-04 - rotación de refresh token', () => {
    beforeEach(() => {
        vi.restoreAllMocks()
        localStorage.clear()
        guardarSesion({ accessToken: 'access-viejo', refreshToken: 'refresh-viejo', usuario: { correo: 'cliente@ejemplo.cl' } })
    })

    it('comparte la renovación y conserva el refresh token nuevo', async () => {
        const post = vi.spyOn(axios, 'post').mockResolvedValue({ data: { accessToken: 'access-nuevo', refreshToken: 'refresh-nuevo' } })
        const [a, b] = await Promise.all([renovarSesion('refresh-viejo'), renovarSesion('refresh-viejo')])
        expect(post).toHaveBeenCalledTimes(1)
        expect(a.refreshToken).toBe('refresh-nuevo')
        expect(b.accessToken).toBe('access-nuevo')
        expect(leerSesion().refreshToken).toBe('refresh-nuevo')
    })

    it('no reutiliza un refresh token que otra pestaña ya rotó', async () => {
        guardarSesion({ accessToken: 'actualizado', refreshToken: 'rotado', usuario: { correo: 'cliente@ejemplo.cl' } })
        const post = vi.spyOn(axios, 'post')
        const nueva = await renovarSesion('refresh-viejo')
        expect(nueva.accessToken).toBe('actualizado')
        expect(post).not.toHaveBeenCalled()
    })

    it('rechaza respuestas sin un refresh token nuevo', async () => {
        vi.spyOn(axios, 'post').mockResolvedValue({ data: { accessToken: 'access-nuevo' } })
        await expect(renovarSesion('refresh-viejo')).rejects.toThrow('refresh token nuevo')
        expect(leerSesion().refreshToken).toBe('refresh-viejo')
    })
})
