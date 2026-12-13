
import { beforeEach, describe, expect, it, vi } from 'vitest'
import api from './api'
import { crearBoleta, listarBoletas, obtenerBoleta } from './boletas'

vi.mock('./api', () => ({ default: { post: vi.fn(), get: vi.fn() } }))

const entregaPrueba = { destinatario: 'Cliente Prueba', direccion: 'Calle 123', region: 'Metropolitana', comuna: 'Melipilla', telefono: '+56912345678' }

describe('J3-08 - servicio de boletas', () => {
    beforeEach(() => vi.clearAllMocks())

    it('envía códigos, cantidades, entrega y resultado sin precios', async () => {
        api.post.mockResolvedValue({ data: { id: 7, total: 45000 } })
        const resultado = await crearBoleta([{ codigo: 'TC001', cantidad: 1, precio: 45000 }], '', entregaPrueba, 'APROBADO')
        expect(api.post).toHaveBeenCalledWith('/boletas', {
            lineas: [{ codigo: 'TC001', cantidad: 1 }], cupon: null, entrega: entregaPrueba, resultadoPago: 'APROBADO'
        })
        expect(resultado.id).toBe(7)
    })

    it('incluye el cupón aplicado y propaga errores de la API', async () => {
        api.post.mockRejectedValue(new Error('Sin conexión'))
        await expect(crearBoleta([{ codigo: 'TC001', cantidad: 2 }], 'felices10', entregaPrueba, 'RECHAZADO'))
            .rejects.toThrow('Sin conexión')
        expect(api.post).toHaveBeenCalledWith('/boletas', {
            lineas: [{ codigo: 'TC001', cantidad: 2 }], cupon: 'felices10', entrega: entregaPrueba, resultadoPago: 'RECHAZADO'
        })
    })
})

describe('J3-09 - consultas de órdenes', () => {
    beforeEach(() => vi.clearAllMocks())

    it('lista todas las boletas usando GET /boletas', async () => {
        api.get.mockResolvedValue({ data: [{ id: 4 }] })
        await expect(listarBoletas()).resolves.toEqual([{ id: 4 }])
        expect(api.get).toHaveBeenCalledWith('/boletas')
    })

    it('consulta una boleta por ID y propaga errores', async () => {
        api.get.mockResolvedValueOnce({ data: { id: 4, detalle: [] } })
        await expect(obtenerBoleta(4)).resolves.toEqual({ id: 4, detalle: [] })
        expect(api.get).toHaveBeenCalledWith('/boletas/4')
        api.get.mockRejectedValueOnce(new Error('Sin conexión'))
        await expect(obtenerBoleta(4)).rejects.toThrow('Sin conexión')
    })
})

describe('J3-10 - compras del cliente', () => {
    it('consulta exclusivamente GET /boletas/mias', async () => {
        const { listarMisCompras } = await import('./boletas')
        api.get.mockResolvedValue({ data: [{ id: 5 }] })
        await expect(listarMisCompras()).resolves.toEqual([{ id: 5 }])
        expect(api.get).toHaveBeenCalledWith('/boletas/mias')
    })
})
